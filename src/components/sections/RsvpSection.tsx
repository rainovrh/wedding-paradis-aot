"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  TicketCheck,
  Users,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useGuest } from "@/components/providers/GuestContext";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { useToast } from "@/components/ui/Toast";
import { DEFAULT_GUEST_NAME } from "@/lib/sanitize";
import { rsvpSchema, type RsvpFormValues } from "@/lib/validation";
import type { AttendanceStatus, RsvpRecord, SessionChoice, WishRecord } from "@/types/wedding";

const RSVP_COOLDOWN_KEY = "paradis_rsvp_cooldown_until";
const COOLDOWN_MS = 60_000;

function readCooldownRemainingSeconds(): number {
  try {
    const storedUntil = Number(
      window.localStorage.getItem(RSVP_COOLDOWN_KEY) ?? "0"
    );
    const remainingMs = storedUntil - Date.now();
    return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
  } catch {
    return 0;
  }
}

function persistCooldownWindow(): void {
  try {
    window.localStorage.setItem(
      RSVP_COOLDOWN_KEY,
      String(Date.now() + COOLDOWN_MS)
    );
  } catch {
    // Ignore storage errors in restricted WebViews.
  }
}

interface RsvpApiResponse {
  ok?: boolean;
  error?: string;
  rsvp?: RsvpRecord;
  wish?: WishRecord | null;
}

const ATTENDANCE_OPTIONS: Array<{
  value: AttendanceStatus;
  label: string;
  sublabel: string;
}> = [
  {
    value: "attending",
    label: "Hadir Mengawal Hari Bahagia",
    sublabel: "Siap menghadiri prosesi di Distrik Mitras",
  },
  {
    value: "tentative",
    label: "Menunggu Konfirmasi Tugas",
    sublabel: "Masih mengupayakan kehadiran",
  },
  {
    value: "not_attending",
    label: "Berhalangan Hadir",
    sublabel: "Mengirimkan doa restu dari kejauhan",
  },
];

const SESSION_OPTIONS: Array<{ value: SessionChoice; label: string }> = [
  { value: "both", label: "Akad & Resepsi" },
  { value: "akad", label: "Akad / Pemberkatan" },
  { value: "resepsi", label: "Resepsi Saja" },
];

/**
 * [M08] Online RSVP form with Zod validation, dynamic pax visibility (hidden &
 * zeroed when `not_attending`), honeypot protection, 60s client cooldown,
 * optional chained wish dispatch, and failure-resilient state retention.
 */
export function RsvpSection() {
  const { guestName } = useGuest();
  const { showToast } = useToast();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const prefilledName =
    guestName && guestName !== DEFAULT_GUEST_NAME ? guestName : "";

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRsvp, setSubmittedRsvp] = useState<RsvpRecord | null>(null);
  const [cooldownRemainingSec, setCooldownRemainingSec] = useState(0);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RsvpFormValues>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      guest_name: prefilledName,
      attendance_status: "attending",
      pax_count: 1,
      session_choice: "both",
      wish_message: "",
      client_mutation_id: "",
      website_url: "",
    },
  });

  const attendanceStatus = useWatch({ control, name: "attendance_status" });
  const paxCount = useWatch({ control, name: "pax_count" });
  const sessionChoice = useWatch({ control, name: "session_choice" });

  useEffect(() => {
    const syncCooldown = () => {
      setCooldownRemainingSec(readCooldownRemainingSeconds());
    };

    const initialTimer = window.setTimeout(syncCooldown, 0);
    const intervalId = window.setInterval(syncCooldown, 1000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  const handleSelectAttendance = (nextStatus: AttendanceStatus) => {
    setValue("attendance_status", nextStatus, { shouldValidate: true });
    if (nextStatus === "not_attending") {
      setValue("pax_count", 0, { shouldValidate: true });
    } else if (paxCount === 0) {
      setValue("pax_count", 1, { shouldValidate: true });
    }
  };

  const onSubmit = async (values: RsvpFormValues) => {
    setSubmitError(null);

    if (cooldownRemainingSec > 0) {
      setSubmitError(
        `Mohon tunggu ${cooldownRemainingSec} detik sebelum mengirim konfirmasi baru.`
      );
      return;
    }

    const trimmedWish = values.wish_message?.trim() ?? "";
    const hasWish = trimmedWish.length >= 3;
    const mutationId = hasWish ? crypto.randomUUID() : "";

    if (hasWish && mutationId) {
      const optimisticWish: WishRecord = {
        id: `optimistic-${mutationId}`,
        rsvp_id: null,
        guest_name: values.guest_name.trim(),
        message: trimmedWish,
        attendance_badge: values.attendance_status,
        is_visible: true,
        client_mutation_id: mutationId,
        created_at: new Date().toISOString(),
      };
      window.dispatchEvent(
        new CustomEvent("aot:wish-optimistic", { detail: optimisticWish })
      );
    }

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          pax_count:
            values.attendance_status === "not_attending"
              ? 0
              : values.pax_count,
          client_mutation_id: mutationId,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as RsvpApiResponse;

      if (!response.ok || !result.ok || !result.rsvp) {
        if (hasWish && mutationId) {
          window.dispatchEvent(
            new CustomEvent("aot:wish-rollback", {
              detail: { client_mutation_id: mutationId },
            })
          );
        }
        setSubmitError(
          result.error ??
            "Gagal menghubungi server RSVP. Data Anda tetap tersimpan di form—silakan kirim ulang."
        );
        return;
      }

      if (hasWish && result.wish) {
        window.dispatchEvent(
          new CustomEvent("aot:wish-confirmed", {
            detail: { client_mutation_id: mutationId, wish: result.wish },
          })
        );
      }

      window.dispatchEvent(
        new CustomEvent("aot:rsvp-submitted", { detail: result.rsvp })
      );

      persistCooldownWindow();
      setCooldownRemainingSec(60);

      setSubmittedRsvp(result.rsvp);
      showToast({
        title: "Kehadiran Tercatat",
        description: "Terima kasih telah mengonfirmasi kehadiran Anda.",
        tone: "success",
      });
    } catch {
      if (hasWish && mutationId) {
        window.dispatchEvent(
          new CustomEvent("aot:wish-rollback", {
            detail: { client_mutation_id: mutationId },
          })
        );
      }
      setSubmitError(
        "Koneksi terputus saat mengirim konfirmasi. Input form Anda tidak hilang—tekan Kirim Ulang saat jaringan kembali stabil."
      );
    }
  };

  return (
    <section
      id="rsvp-section"
      aria-labelledby="rsvp-heading"
      className="border-t border-border-light bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Daftar Pasukan Kehormatan
          </p>
          <h2
            id="rsvp-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Konfirmasi Kehadiran
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Bantu kami mempersiapkan jamuan dan tempat duduk terbaik dengan
            mengonfirmasi kehadiran Anda sebelum 5 Desember 2026.
          </p>
          <ScarfDivider className="mt-7" />
        </div>

        <div className="mt-12 rounded-2xl border border-border-light bg-surface-card-light p-6 shadow-xs sm:p-9">
          {submittedRsvp ? (
            <m.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.15 : 0.45 }}
              className="flex flex-col items-center space-y-5 py-4 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-brass/50 bg-obsidian text-brass">
                <WingsCrest size={40} />
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-3 py-1 font-crest text-[11px] tracking-[0.16em] text-emerald uppercase">
                  <TicketCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Kehadiran Tercatat dalam Arsip Kerajaan
                </span>
                <h3 className="pt-1 font-display text-3xl font-medium text-on-light">
                  Terima Kasih, {submittedRsvp.guest_name}
                </h3>
                <p className="text-sm text-muted">
                  Status:{" "}
                  <strong className="text-on-light">
                    {
                      ATTENDANCE_OPTIONS.find(
                        (opt) => opt.value === submittedRsvp.attendance_status
                      )?.label
                    }
                  </strong>
                  {submittedRsvp.attendance_status !== "not_attending" && (
                    <>
                      {" "}
                      ·{" "}
                      <span className="font-mono">
                        {submittedRsvp.pax_count} Tamu
                      </span>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href="#wishes-section"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald bg-emerald px-5 py-2.5 text-xs font-semibold text-on-dark transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-emerald"
                >
                  Lihat &amp; Kirim Ucapan di Buku Tamu
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedRsvp(null)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border-light bg-parchment/70 px-4 py-2.5 text-xs font-medium text-on-light transition-colors hover:border-emerald focus-visible:outline-2 focus-visible:outline-emerald"
                >
                  Perbarui Konfirmasi
                </button>
              </div>
            </m.div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-6"
            >
              {/* Honeypot Trap */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="rsvp-website-url">Website</label>
                <input
                  id="rsvp-website-url"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("website_url")}
                />
              </div>

              {/* Guest Name */}
              <div className="space-y-2">
                <label
                  htmlFor="rsvp-guest-name"
                  className="block font-crest text-xs tracking-[0.14em] text-on-light uppercase"
                >
                  Nama Lengkap / Keluarga
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  maxLength={80}
                  placeholder="Contoh: Levi Ackerman"
                  {...register("guest_name")}
                  className="w-full rounded-xl border border-border-light bg-parchment/45 px-4 py-3 text-sm text-on-light placeholder:text-muted/70 focus:border-emerald focus:outline-none"
                />
                {errors.guest_name && (
                  <p role="alert" className="text-xs text-crimson">
                    {errors.guest_name.message}
                  </p>
                )}
              </div>

              {/* Attendance Status Radio Group */}
              <fieldset className="space-y-2.5">
                <legend className="font-crest text-xs tracking-[0.14em] text-on-light uppercase">
                  Status Kehadiran
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {ATTENDANCE_OPTIONS.map((option) => {
                    const isSelected = attendanceStatus === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectAttendance(option.value)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald ${
                          isSelected
                            ? "border-emerald bg-emerald text-on-dark shadow-xs"
                            : "border-border-light bg-parchment/40 text-on-light hover:border-brass"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-semibold">
                            {option.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-brass"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <span
                          className={`mt-1 text-[11px] leading-snug ${
                            isSelected ? "text-on-dark/80" : "text-muted"
                          }`}
                        >
                          {option.sublabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Dynamic Pax & Session Selector (hidden & reset to 0 when not_attending) */}
              <AnimatePresence initial={false}>
                {attendanceStatus !== "not_attending" && (
                  <m.div
                    key="rsvp-pax-session-panel"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.25,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="grid grid-cols-1 gap-5 rounded-xl border border-border-light bg-parchment/35 p-4 sm:grid-cols-2"
                  >
                    {/* Pax Count */}
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 font-crest text-xs tracking-[0.14em] text-on-light uppercase">
                        <Users className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                        Jumlah Tamu (Pax)
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {[1, 2, 3, 4].map((count) => {
                          const active = paxCount === count;
                          return (
                            <button
                              key={count}
                              type="button"
                              onClick={() =>
                                setValue("pax_count", count, {
                                  shouldValidate: true,
                                })
                              }
                              aria-pressed={active}
                              className={`min-h-10 rounded-lg border font-mono text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-emerald ${
                                active
                                  ? "border-emerald bg-emerald text-on-dark"
                                  : "border-border-light bg-surface-card-light text-on-light hover:border-brass"
                              }`}
                            >
                              {count}
                            </button>
                          );
                        })}
                      </div>
                      {errors.pax_count && (
                        <p role="alert" className="text-xs text-crimson">
                          {errors.pax_count.message}
                        </p>
                      )}
                    </div>

                    {/* Session Choice */}
                    <div className="space-y-2">
                      <span className="block font-crest text-xs tracking-[0.14em] text-on-light uppercase">
                        Sesi yang Dihadiri
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {SESSION_OPTIONS.map((session) => {
                          const active = sessionChoice === session.value;
                          return (
                            <button
                              key={session.value}
                              type="button"
                              onClick={() =>
                                setValue("session_choice", session.value, {
                                  shouldValidate: true,
                                })
                              }
                              aria-pressed={active}
                              className={`min-h-10 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald ${
                                active
                                  ? "border-emerald bg-emerald text-on-dark"
                                  : "border-border-light bg-surface-card-light text-on-light hover:border-brass"
                              }`}
                            >
                              {session.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </m.div>
                )}
              </AnimatePresence>

              {/* Optional Chained Wish Message */}
              <div className="space-y-2">
                <label
                  htmlFor="rsvp-wish-message"
                  className="block font-crest text-xs tracking-[0.14em] text-on-light uppercase"
                >
                  Sertakan Doa &amp; Ucapan (Opsional)
                </label>
                <textarea
                  id="rsvp-wish-message"
                  rows={3}
                  maxLength={500}
                  placeholder="Sekalian tuliskan doa singkat yang otomatis tampil di Buku Tamu..."
                  {...register("wish_message")}
                  className="w-full rounded-xl border border-border-light bg-parchment/45 px-4 py-3 text-sm text-on-light placeholder:text-muted/70 focus:border-emerald focus:outline-none"
                />
                {errors.wish_message && (
                  <p role="alert" className="text-xs text-crimson">
                    {errors.wish_message.message}
                  </p>
                )}
              </div>

              {/* Resilient Error Alert with Retry Action */}
              {submitError && (
                <div
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-crimson/45 bg-crimson/10 p-4 text-xs text-crimson sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <p className="leading-relaxed">{submitError}</p>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-crimson bg-crimson px-3.5 py-1.5 text-xs font-semibold text-on-dark transition-colors hover:bg-obsidian"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kirim Ulang</span>
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-mono text-[11px] text-muted">
                  {cooldownRemainingSec > 0
                    ? `Cooldown anti-spam aktif (${cooldownRemainingSec}d)`
                    : "Dilindungi validasi Zod & proteksi anti-spam"}
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting || cooldownRemainingSec > 0}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald bg-emerald px-7 py-3 text-xs font-semibold tracking-wide text-on-dark transition-colors hover:bg-obsidian disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Mengirim Konfirmasi...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kirim Konfirmasi Kehadiran</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
