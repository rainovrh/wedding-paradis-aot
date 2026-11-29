"use client";

import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { m, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  Send,
  WifiOff,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useGuest } from "@/components/providers/GuestContext";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { useToast } from "@/components/ui/Toast";
import { DEFAULT_GUEST_NAME } from "@/lib/sanitize";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { wishSchema, type WishFormValues } from "@/lib/validation";
import type { AttendanceBadge, RsvpRecord, WishRecord } from "@/types/wedding";

const WISHES_PAGE_SIZE = 10;

interface DisplayWish extends WishRecord {
  isOptimistic?: boolean;
}

interface WishApiResponse {
  ok?: boolean;
  error?: string;
  wish?: WishRecord;
}

const BADGE_META: Record<
  AttendanceBadge,
  { label: string; badgeClass: string }
> = {
  attending: {
    label: "Hadir",
    badgeClass: "border-emerald/50 bg-emerald/25 text-brass",
  },
  not_attending: {
    label: "Berhalangan",
    badgeClass: "border-crimson/50 bg-crimson/20 text-on-dark/90",
  },
  tentative: {
    label: "Ragu",
    badgeClass: "border-brass/45 bg-brass/15 text-brass",
  },
  guest: {
    label: "Tamu",
    badgeClass: "border-border-dark bg-obsidian/70 text-on-dark/75",
  },
};

function mergeOrPrependWish(
  currentList: DisplayWish[],
  incoming: WishRecord
): DisplayWish[] {
  const existingIndex = currentList.findIndex(
    (item) =>
      item.id === incoming.id ||
      (Boolean(incoming.client_mutation_id) &&
        item.client_mutation_id === incoming.client_mutation_id)
  );

  if (existingIndex !== -1) {
    const next = [...currentList];
    next[existingIndex] = { ...incoming, isOptimistic: false };
    return next;
  }

  return [{ ...incoming, isOptimistic: false }, ...currentList];
}

function formatWishDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "Baru saja";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(parsed);
}

/**
 * [M09] Real-time guestbook & wishes section featuring Optimistic UI
 * deduplication via `client_mutation_id`, Supabase Realtime WebSocket INSERT
 * sync, cursor-based pagination, XSS-safe plain-text rendering, and offline/channel
 * resilience.
 */
export function WishesSection() {
  const { guestName } = useGuest();
  const { showToast } = useToast();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const prefilledName =
    guestName && guestName !== DEFAULT_GUEST_NAME ? guestName : "";

  const [wishes, setWishes] = useState<DisplayWish[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(true);
  const [realtimeDisconnected, setRealtimeDisconnected] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [linkedRsvp, setLinkedRsvp] = useState<{
    id: string;
    badge: AttendanceBadge;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<WishFormValues>({
    resolver: zodResolver(wishSchema),
    defaultValues: {
      guest_name: prefilledName,
      message: "",
      attendance_badge: "guest",
      rsvp_id: null,
      client_mutation_id: "",
      website_url: "",
    },
  });

  const messageValue = useWatch({ control, name: "message" }) ?? "";

  const fetchWishesPage = useCallback(
    async (cursorIso?: string) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setIsSupabaseConfigured(false);
        setIsInitialLoading(false);
        setIsLoadingMore(false);
        return;
      }

      setIsSupabaseConfigured(true);

      let query = supabase
        .from("wishes")
        .select(
          "id, rsvp_id, guest_name, message, attendance_badge, is_visible, client_mutation_id, created_at"
        )
        .eq("is_visible", true)
        .order("created_at", { ascending: false })
        .limit(WISHES_PAGE_SIZE + 1);

      if (cursorIso) {
        query = query.lt("created_at", cursorIso);
      }

      const { data, error } = await query;

      if (error || !data) {
        setIsInitialLoading(false);
        setIsLoadingMore(false);
        return;
      }

      const pageItems = data.slice(0, WISHES_PAGE_SIZE);
      setHasMore(data.length > WISHES_PAGE_SIZE);

      if (cursorIso) {
        setWishes((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const appended = pageItems.filter(
            (row) => !existingIds.has(row.id)
          );
          return [...prev, ...appended];
        });
      } else {
        setWishes((prev) => {
          const optimisticOnly = prev.filter((item) => item.isOptimistic);
          const merged = [...optimisticOnly];
          for (const row of pageItems) {
            const dup = merged.some(
              (item) =>
                item.id === row.id ||
                (Boolean(row.client_mutation_id) &&
                  item.client_mutation_id === row.client_mutation_id)
            );
            if (!dup) {
              merged.push(row);
            }
          }
          return merged;
        });
      }

      setIsInitialLoading(false);
      setIsLoadingMore(false);
    },
    []
  );

  // Initial load + Supabase Realtime subscription
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      void fetchWishesPage();
    }, 0);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return () => {
        window.clearTimeout(initTimer);
      };
    }

    const channel = supabase
      .channel("public:wishes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "wishes",
        },
        (payload) => {
          const incoming = payload.new as WishRecord;
          if (!incoming || incoming.is_visible === false) {
            return;
          }
          setWishes((prev) => mergeOrPrependWish(prev, incoming));
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeDisconnected(false);
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeDisconnected(true);
        }
      });

    return () => {
      window.clearTimeout(initTimer);
      void supabase.removeChannel(channel);
    };
  }, [fetchWishesPage]);

  // Coordinate optimistic updates & attendance badge sync from RsvpSection (M08)
  useEffect(() => {
    const handleOptimisticWish = (event: Event) => {
      const customEvent = event as CustomEvent<WishRecord>;
      if (!customEvent.detail) {
        return;
      }
      setWishes((prev) => [
        { ...customEvent.detail, isOptimistic: true },
        ...prev,
      ]);
    };

    const handleRollbackWish = (event: Event) => {
      const customEvent = event as CustomEvent<{ client_mutation_id: string }>;
      const mutationId = customEvent.detail?.client_mutation_id;
      if (!mutationId) {
        return;
      }
      setWishes((prev) =>
        prev.filter((item) => item.client_mutation_id !== mutationId)
      );
    };

    const handleConfirmedWish = (event: Event) => {
      const customEvent = event as CustomEvent<{
        client_mutation_id: string;
        wish: WishRecord;
      }>;
      if (!customEvent.detail?.wish) {
        return;
      }
      setWishes((prev) => mergeOrPrependWish(prev, customEvent.detail.wish));
    };

    const handleRsvpSubmitted = (event: Event) => {
      const customEvent = event as CustomEvent<RsvpRecord>;
      const rsvp = customEvent.detail;
      if (!rsvp) {
        return;
      }
      setLinkedRsvp({ id: rsvp.id, badge: rsvp.attendance_status });
      setValue("guest_name", rsvp.guest_name);
    };

    window.addEventListener("aot:wish-optimistic", handleOptimisticWish);
    window.addEventListener("aot:wish-rollback", handleRollbackWish);
    window.addEventListener("aot:wish-confirmed", handleConfirmedWish);
    window.addEventListener("aot:rsvp-submitted", handleRsvpSubmitted);

    return () => {
      window.removeEventListener("aot:wish-optimistic", handleOptimisticWish);
      window.removeEventListener("aot:wish-rollback", handleRollbackWish);
      window.removeEventListener("aot:wish-confirmed", handleConfirmedWish);
      window.removeEventListener("aot:rsvp-submitted", handleRsvpSubmitted);
    };
  }, [setValue]);

  const handleLoadMore = () => {
    const persistedWishes = wishes.filter((item) => !item.isOptimistic);
    const oldest = persistedWishes[persistedWishes.length - 1];
    if (!oldest || isLoadingMore) {
      return;
    }
    setIsLoadingMore(true);
    void fetchWishesPage(oldest.created_at);
  };

  const handleManualRefresh = () => {
    setIsInitialLoading(true);
    setRealtimeDisconnected(false);
    void fetchWishesPage();
  };

  const onSubmitWish = async (values: WishFormValues) => {
    setSubmitError(null);
    const mutationId = crypto.randomUUID();
    const badge: AttendanceBadge = linkedRsvp?.badge ?? "guest";

    const optimisticEntry: DisplayWish = {
      id: `optimistic-${mutationId}`,
      rsvp_id: linkedRsvp?.id ?? null,
      guest_name: values.guest_name.trim(),
      message: values.message.trim(),
      attendance_badge: badge,
      is_visible: true,
      client_mutation_id: mutationId,
      created_at: new Date().toISOString(),
      isOptimistic: true,
    };

    setWishes((prev) => [optimisticEntry, ...prev]);

    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guest_name: values.guest_name,
          message: values.message,
          attendance_badge: badge,
          rsvp_id: linkedRsvp?.id ?? null,
          client_mutation_id: mutationId,
          website_url: values.website_url,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as WishApiResponse;

      if (!response.ok || !result.ok || !result.wish) {
        setWishes((prev) =>
          prev.filter((item) => item.client_mutation_id !== mutationId)
        );
        setSubmitError(
          result.error ??
            "Gagal mengirim ucapan. Pesan Anda tetap terjaga—silakan coba lagi."
        );
        return;
      }

      setWishes((prev) => mergeOrPrependWish(prev, result.wish as WishRecord));
      resetField("message");
      showToast({
        title: "Doa & Ucapan Terkirim",
        description: "Terima kasih atas untaian doa terbaik untuk Eren & Mikasa.",
        tone: "success",
      });
    } catch {
      setWishes((prev) =>
        prev.filter((item) => item.client_mutation_id !== mutationId)
      );
      setSubmitError(
        "Koneksi terputus saat mengirim ucapan. Teks Anda tidak hilang—silakan Kirim Ulang."
      );
    }
  };

  return (
    <section
      id="wishes-section"
      aria-labelledby="wishes-heading"
      className="border-t border-border-dark bg-obsidian px-4 py-16 text-on-dark sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.22em] text-brass uppercase">
            Buku Tamu Digital · Real-Time
          </p>
          <h2
            id="wishes-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-dark sm:text-5xl"
          >
            Catatan Harapan &amp; Doa dari Balik Dinding
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-on-dark/75">
            Tinggalkan jejak doa restu untuk lembaran baru Eren &amp; Mikasa.
            Ucapan tampil seketika tanpa perlu memuat ulang halaman.
          </p>
          <ScarfDivider className="mt-7 max-w-sm" />
        </div>

        {/* Standalone Wish Form */}
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.55 }}
          className="mt-12 rounded-2xl border border-brass/30 bg-surface-card-dark p-6 sm:p-8"
        >
          <form
            onSubmit={handleSubmit(onSubmitWish)}
            noValidate
            className="space-y-4"
          >
            {/* Honeypot Trap */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="wish-website-url">Website</label>
              <input
                id="wish-website-url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website_url")}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
              <div className="space-y-1.5">
                <label
                  htmlFor="wish-guest-name"
                  className="block font-crest text-[11px] tracking-[0.14em] text-brass uppercase"
                >
                  Nama Pengirim
                </label>
                <input
                  id="wish-guest-name"
                  type="text"
                  maxLength={80}
                  placeholder="Nama lengkap atau sapaan Anda"
                  {...register("guest_name")}
                  className="w-full rounded-xl border border-border-dark bg-obsidian/80 px-4 py-2.5 text-sm text-on-dark placeholder:text-on-dark/45 focus:border-brass focus:outline-none"
                />
                {errors.guest_name && (
                  <p role="alert" className="text-xs text-crimson">
                    {errors.guest_name.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border-dark bg-obsidian/50 px-4 py-2.5 text-xs">
                <span className="text-on-dark/70">Badge Status:</span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-crest text-[10px] tracking-[0.14em] uppercase ${
                    BADGE_META[linkedRsvp?.badge ?? "guest"].badgeClass
                  }`}
                >
                  {BADGE_META[linkedRsvp?.badge ?? "guest"].label}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="wish-message"
                  className="block font-crest text-[11px] tracking-[0.14em] text-brass uppercase"
                >
                  Doa &amp; Ucapan
                </label>
                <span className="font-mono text-[11px] tabular-nums text-on-dark/60">
                  {messageValue.length} / 500
                </span>
              </div>
              <textarea
                id="wish-message"
                rows={3}
                maxLength={500}
                placeholder="Tuliskan doa terbaik Anda untuk lembaran baru Eren & Mikasa..."
                {...register("message")}
                className="w-full rounded-xl border border-border-dark bg-obsidian/80 px-4 py-3 text-sm text-on-dark placeholder:text-on-dark/45 focus:border-brass focus:outline-none"
              />
              {errors.message && (
                <p role="alert" className="text-xs text-crimson">
                  {errors.message.message}
                </p>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-crimson/60 bg-crimson/15 p-3.5 text-xs text-on-dark sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" aria-hidden="true" />
                  <p>{submitError}</p>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-brass bg-brass px-3 py-1 text-xs font-semibold text-obsidian"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kirim Ulang</span>
                </button>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brass bg-brass px-6 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:border-brass-hover hover:bg-brass-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Mengirim Ucapan...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Kirim Ucapan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </m.div>

        {/* Realtime Channel Resilience Banner */}
        {(realtimeDisconnected || !isSupabaseConfigured) && (
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-border-dark bg-surface-card-dark/80 px-4 py-3 text-xs text-on-dark/80 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <WifiOff className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>
                {!isSupabaseConfigured
                  ? "Mode preview lokal: isi NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY untuk mengaktifkan sinkronisasi database real-time."
                  : "Koneksi real-time WebSocket terputus. Tekan tombol di kanan untuk menyegarkan ucapan terbaru."}
              </span>
            </div>
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleManualRefresh}
                className="inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-brass/50 px-3 py-1 text-xs font-medium text-brass hover:border-brass"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Segarkan Ucapan</span>
              </button>
            )}
          </div>
        )}

        {/* Wishes Feed */}
        <div className="mt-8 space-y-4">
          {isInitialLoading ? (
            <div className="space-y-4" aria-label="Memuat ucapan tamu">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="animate-pulse rounded-2xl border border-border-dark bg-surface-card-dark/70 p-5 motion-reduce:animate-none"
                >
                  <div className="h-4 w-36 rounded bg-obsidian/70" />
                  <div className="mt-3 h-3 w-full rounded bg-obsidian/70" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-obsidian/70" />
                </div>
              ))}
            </div>
          ) : wishes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border-dark bg-surface-card-dark/60 px-6 py-12 text-center">
              <MessageSquareHeart
                className="h-8 w-8 text-brass/80"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="font-display text-xl text-on-dark">
                Belum Ada Ucapan yang Tercatat
              </p>
              <p className="max-w-md text-xs text-on-dark/70">
                Jadilah tamu kehormatan pertama yang menuliskan doa restu untuk
                Eren &amp; Mikasa.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {wishes.map((wish) => {
                const badge = BADGE_META[wish.attendance_badge] ?? BADGE_META.guest;
                return (
                  <article
                    key={wish.id}
                    className={`rounded-2xl border bg-surface-card-dark p-5 transition-opacity ${
                      wish.isOptimistic
                        ? "border-brass/60 opacity-85"
                        : "border-border-dark"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-xl font-medium text-on-dark">
                          {wish.guest_name}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 font-crest text-[10px] tracking-[0.14em] uppercase ${badge.badgeClass}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <time
                        dateTime={wish.created_at}
                        className="font-mono text-[11px] tabular-nums text-on-dark/60"
                      >
                        {wish.isOptimistic
                          ? "Mengirim..."
                          : formatWishDate(wish.created_at)}
                      </time>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-on-dark/90">
                      {wish.message}
                    </p>
                  </article>
                );
              })}

              {hasMore && (
                <div className="flex justify-center pt-4">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brass/50 bg-surface-card-dark px-6 py-2.5 text-xs font-medium text-brass transition-colors hover:border-brass hover:bg-brass/10 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-brass"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Memuat Ucapan...</span>
                      </>
                    ) : (
                      <span>Muat Ucapan Lainnya</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
