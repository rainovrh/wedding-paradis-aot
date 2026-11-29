import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, hashClientIp } from "@/lib/rate-limit";
import { sanitizePlainText } from "@/lib/sanitize";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { wishSchema } from "@/lib/validation";
import type { WishRecord } from "@/types/wedding";

/**
 * Validates, rate-limits, sanitizes XSS payloads, and persists a guestbook
 * wish into Supabase PostgreSQL.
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
    const fakeWish: WishRecord = {
      id: randomUUID(),
      rsvp_id: null,
      guest_name: "Tamu Kehormatan",
      message: "Selamat menempuh hidup baru.",
      attendance_badge: "guest",
      is_visible: true,
      client_mutation_id: randomUUID(),
      created_at: new Date().toISOString(),
    };
    return NextResponse.json(
      { ok: true, simulated: true, wish: fakeWish },
      { status: 201 }
    );
  }

  const ipHash = hashClientIp(request);
  const rateLimit = checkRateLimit(ipHash, 5, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Terlalu banyak pengiriman ucapan dalam satu menit. Silakan tunggu sebentar.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  const parsed = wishSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Ucapan tidak memenuhi validasi.",
      },
      { status: 400 }
    );
  }

  const sanitizedName = sanitizePlainText(parsed.data.guest_name, 80);
  const sanitizedMessage = sanitizePlainText(parsed.data.message, 500);

  if (sanitizedName.length < 2 || sanitizedMessage.length < 3) {
    return NextResponse.json(
      { error: "Nama atau teks ucapan tidak valid setelah sanitasi." },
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

  const mutationId =
    parsed.data.client_mutation_id && parsed.data.client_mutation_id.length > 0
      ? parsed.data.client_mutation_id
      : randomUUID();

  const { data: insertedWish, error: wishError } = await supabase
    .from("wishes")
    .insert({
      rsvp_id: parsed.data.rsvp_id ?? null,
      guest_name: sanitizedName,
      message: sanitizedMessage,
      attendance_badge: parsed.data.attendance_badge ?? "guest",
      is_visible: true,
      client_mutation_id: mutationId,
    })
    .select(
      "id, rsvp_id, guest_name, message, attendance_badge, is_visible, client_mutation_id, created_at"
    )
    .single();

  if (wishError || !insertedWish) {
    return NextResponse.json(
      { error: "Gagal menyimpan ucapan ke arsip buku tamu." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      wish: insertedWish,
    },
    { status: 201 }
  );
}
