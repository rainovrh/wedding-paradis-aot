import { randomUUID } from "node:crypto";
import { connection, NextResponse } from "next/server";
import { checkRateLimit, hashClientIp } from "@/lib/rate-limit";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { rsvpSchema } from "@/lib/validation";
import type { RsvpRecord, WishRecord } from "@/types/wedding";

/**
 * Public aggregate RSVP summary (no personal guest names or IP hashes exposed).
 */
export async function GET() {
  await connection();

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      totalResponses: 0,
      totalAttendingGuests: 0,
      attendingCount: 0,
      tentativeCount: 0,
      notAttendingCount: 0,
    });
  }

  const { data, error } = await supabase
    .from("rsvps")
    .select("attendance_status, pax_count");

  if (error || !data) {
    return NextResponse.json(
      { error: "Gagal mengambil ringkasan kehadiran." },
      { status: 500 }
    );
  }

  let attendingCount = 0;
  let tentativeCount = 0;
  let notAttendingCount = 0;
  let totalAttendingGuests = 0;

  for (const row of data) {
    if (row.attendance_status === "attending") {
      attendingCount += 1;
      totalAttendingGuests += row.pax_count;
    } else if (row.attendance_status === "tentative") {
      tentativeCount += 1;
    } else {
      notAttendingCount += 1;
    }
  }

  return NextResponse.json({
    configured: true,
    totalResponses: data.length,
    totalAttendingGuests,
    attendingCount,
    tentativeCount,
    notAttendingCount,
  });
}

/**
 * Validates, rate-limits, sanitizes, and persists an RSVP record (and optional
 * paired guestbook wish) into Supabase PostgreSQL.
 */
export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format payload JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Payload request tidak valid." },
      { status: 400 }
    );
  }

  const bodyRecord = rawBody as Record<string, unknown>;

  // Honeypot trap: silently accept bot submissions without writing to DB.
  if (
    typeof bodyRecord.website_url === "string" &&
    bodyRecord.website_url.trim().length > 0
  ) {
    const fakeRsvp: RsvpRecord = {
      id: randomUUID(),
      guest_name: "Tamu Kehormatan",
      attendance_status: "attending",
      pax_count: 1,
      session_choice: "both",
      created_at: new Date().toISOString(),
    };
    return NextResponse.json(
      { ok: true, simulated: true, rsvp: fakeRsvp, wish: null },
      { status: 201 }
    );
  }

  const ipHash = hashClientIp(request);
  const rateLimit = checkRateLimit(ipHash, 5, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak permintaan dari perangkat ini. Mohon tunggu sebentar sebelum mengirim ulang.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  const parsed = rsvpSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Data RSVP tidak memenuhi validasi.",
      },
      { status: 400 }
    );
  }

  const sanitizedName = sanitizePlainText(parsed.data.guest_name, 80);
  if (sanitizedName.length < 2) {
    return NextResponse.json(
      { error: "Nama tamu tidak valid setelah sanitasi teks." },
      { status: 400 }
    );
  }

  const rawWish = parsed.data.wish_message?.trim() ?? "";
  const sanitizedWish = rawWish ? sanitizePlainText(rawWish, 500) : "";
  if (rawWish.length > 0 && sanitizedWish.length < 3) {
    return NextResponse.json(
      { error: "Ucapan minimal 3 karakter teks valid." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Konfigurasi database server belum lengkap." },
      { status: 503 }
    );
  }

  const normalizedPax =
    parsed.data.attendance_status === "not_attending"
      ? 0
      : parsed.data.pax_count;

  const { data: insertedRsvp, error: rsvpError } = await supabase
    .from("rsvps")
    .insert({
      guest_name: sanitizedName,
      attendance_status: parsed.data.attendance_status,
      pax_count: normalizedPax,
      session_choice: parsed.data.session_choice,
      ip_hash: ipHash,
    })
    .select(
      "id, guest_name, attendance_status, pax_count, session_choice, created_at"
    )
    .single();

  if (rsvpError || !insertedRsvp) {
    return NextResponse.json(
      { error: "Gagal menyimpan konfirmasi kehadiran ke arsip database." },
      { status: 500 }
    );
  }

  let insertedWish: WishRecord | null = null;
  if (sanitizedWish.length >= 3) {
    const mutationId =
      parsed.data.client_mutation_id &&
      parsed.data.client_mutation_id.length > 0
        ? parsed.data.client_mutation_id
        : randomUUID();

    const { data: wishRow } = await supabase
      .from("wishes")
      .insert({
        rsvp_id: insertedRsvp.id,
        guest_name: sanitizedName,
        message: sanitizedWish,
        attendance_badge: parsed.data.attendance_status,
        is_visible: true,
        client_mutation_id: mutationId,
      })
      .select(
        "id, rsvp_id, guest_name, message, attendance_badge, is_visible, client_mutation_id, created_at"
      )
      .single();

    if (wishRow) {
      insertedWish = wishRow;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      rsvp: insertedRsvp,
      wish: insertedWish,
    },
    { status: 201 }
  );
}
