"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  ExternalLink,
  Radio,
  Tv,
  Video,
  X,
} from "lucide-react";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { useToast } from "@/components/ui/Toast";
import { weddingConfig } from "@/config/wedding";
import { useClipboard } from "@/hooks/useClipboard";
import { useCountdown } from "@/hooks/useCountdown";
import type { EventPhase, LiveStreamPlatform } from "@/types/wedding";

interface LiveStreamSectionProps {
  simulatedPhase: EventPhase | null;
  onSimulatedPhaseChange: (phase: EventPhase | null) => void;
}

function getPlatformIcon(id: LiveStreamPlatform["id"]) {
  switch (id) {
    case "youtube":
      return <Tv className="h-5 w-5 text-brass" strokeWidth={1.6} aria-hidden="true" />;
    case "instagram":
      return <Radio className="h-5 w-5 text-brass" strokeWidth={1.6} aria-hidden="true" />;
    case "zoom":
      return <Video className="h-5 w-5 text-brass" strokeWidth={1.6} aria-hidden="true" />;
  }
}

function getPhaseStatusMeta(phase: EventPhase) {
  switch (phase) {
    case "LIVE_TODAY":
      return {
        label: "Siaran Langsung Berlangsung",
        dotClass: "bg-crimson",
        ctaLabel: "Gabung Siaran Sekarang",
      };
    case "CONCLUDED":
      return {
        label: "Siaran Telah Selesai",
        dotClass: "bg-muted",
        ctaLabel: "Lihat Arsip Simulasi",
      };
    default:
      return {
        label: "Menunggu Sinyal Transmisi",
        dotClass: "bg-brass",
        ctaLabel: "Pratinjau Tautan Siaran",
      };
  }
}

/**
 * [M11] Live streaming access cards (YouTube Live, Instagram Live, Zoom)
 * synchronized with M04 event timing and featuring a Portfolio Simulation Mode
 * dialog so recruiters can interactively test all 3 phases without dead links.
 */
export function LiveStreamSection({
  simulatedPhase,
  onSimulatedPhaseChange,
}: LiveStreamSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { phase } = useCountdown(
    weddingConfig.countdownTargetIso,
    weddingConfig.eventEndIso,
    simulatedPhase
  );
  const statusMeta = getPhaseStatusMeta(phase);
  const { copy, copiedKey } = useClipboard();
  const { showToast } = useToast();

  const [selectedPlatform, setSelectedPlatform] =
    useState<LiveStreamPlatform | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleOpenSimulationModal = (
    platform: LiveStreamPlatform,
    triggerEl: HTMLButtonElement
  ) => {
    lastTriggerRef.current = triggerEl;
    setSelectedPlatform(platform);
  };

  const handleCloseModal = () => {
    setSelectedPlatform(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!selectedPlatform) {
      return;
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedPlatform(null);
        window.requestAnimationFrame(() => {
          lastTriggerRef.current?.focus();
        });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPlatform]);

  const handleCopyZoomField = async (
    label: string,
    value: string,
    key: string
  ) => {
    const ok = await copy(value, key);
    if (ok) {
      showToast({
        title: `${label} Zoom Disalin`,
        description: value,
        tone: "success",
      });
    }
  };

  const phaseOptions: Array<{ value: EventPhase | null; label: string }> = [
    { value: null, label: "Real-Time" },
    { value: "UPCOMING", label: "UPCOMING" },
    { value: "LIVE_TODAY", label: "LIVE_TODAY" },
    { value: "CONCLUDED", label: "CONCLUDED" },
  ];

  return (
    <section
      aria-labelledby="livestream-heading"
      className="border-t border-border-dark bg-obsidian px-4 py-16 text-on-dark sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.22em] text-brass uppercase">
            Transmisi Sinyal Jarak Jauh
          </p>
          <h2
            id="livestream-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-dark sm:text-5xl"
          >
            Saksikan Prosesi dari Jauh
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-on-dark/75">
            Bagi kerabat di luar pulau maupun luar negeri, seluruh prosesi Akad
            dan sambutan dapat diikuti secara daring melalui kanal resmi berikut.
          </p>

          {/* Dynamic Synchronized Live Status Indicator */}
          <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-border-dark bg-surface-card-dark px-4 py-1.5 text-xs">
            <span
              className={`h-2.5 w-2.5 rounded-full ${statusMeta.dotClass} ${
                phase === "LIVE_TODAY" && !prefersReducedMotion
                  ? "animate-pulse"
                  : ""
              }`}
              aria-hidden="true"
            />
            <span className="font-crest tracking-[0.14em] text-on-dark uppercase">
              {statusMeta.label}
            </span>
            {simulatedPhase && (
              <span className="rounded bg-brass/15 px-1.5 py-0.5 font-mono text-[10px] text-brass">
                SIMULASI
              </span>
            )}
          </div>

          <ScarfDivider className="mt-7 max-w-sm" />
        </div>

        {/* 3 Streaming Platform Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {weddingConfig.liveStreams.map((platform) => (
            <m.article
              key={platform.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-brass/30 bg-surface-card-dark p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  {getPlatformIcon(platform.id)}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border-dark bg-obsidian px-2.5 py-1 text-[10px] font-medium text-on-dark/85">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass} ${
                        phase === "LIVE_TODAY" && !prefersReducedMotion
                          ? "animate-pulse"
                          : ""
                      }`}
                      aria-hidden="true"
                    />
                    {phase === "LIVE_TODAY"
                      ? "LIVE"
                      : phase === "CONCLUDED"
                        ? "ENDED"
                        : "UPCOMING"}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-medium text-on-dark">
                  {platform.name}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-brass">
                  {platform.handleOrLabel}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-on-dark/75">
                  {platform.description}
                </p>

                {/* Zoom Quick Copy Credentials */}
                {platform.id === "zoom" &&
                  platform.meetingId &&
                  platform.passcode && (
                    <div className="mt-4 space-y-2 rounded-xl border border-border-dark bg-obsidian/70 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] text-on-dark/60 uppercase">
                            Meeting ID
                          </p>
                          <p className="font-mono text-xs tabular-nums text-on-dark">
                            {platform.meetingId}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyZoomField(
                              "Meeting ID",
                              platform.meetingId ?? "",
                              "zoom-id"
                            )
                          }
                          aria-label="Salin Meeting ID Zoom"
                          className="inline-flex items-center gap-1 rounded-lg border border-border-dark px-2.5 py-1.5 text-[11px] text-brass transition-colors hover:border-brass focus-visible:outline-2 focus-visible:outline-brass"
                        >
                          {copiedKey === "zoom-id" ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedKey === "zoom-id" ? "Disalin" : "Salin"}</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-border-dark pt-2">
                        <div>
                          <p className="text-[10px] text-on-dark/60 uppercase">
                            Passcode
                          </p>
                          <p className="font-mono text-xs tabular-nums text-on-dark">
                            {platform.passcode}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyZoomField(
                              "Passcode",
                              platform.passcode ?? "",
                              "zoom-pass"
                            )
                          }
                          aria-label="Salin Passcode Zoom"
                          className="inline-flex items-center gap-1 rounded-lg border border-border-dark px-2.5 py-1.5 text-[11px] text-brass transition-colors hover:border-brass focus-visible:outline-2 focus-visible:outline-brass"
                        >
                          {copiedKey === "zoom-pass" ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedKey === "zoom-pass" ? "Disalin" : "Salin"}</span>
                        </button>
                      </div>
                    </div>
                  )}
              </div>

              <button
                type="button"
                onClick={(event) =>
                  handleOpenSimulationModal(platform, event.currentTarget)
                }
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-brass/60 bg-brass/10 px-4 py-2.5 text-xs font-semibold text-brass transition-colors hover:border-brass hover:bg-brass hover:text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                <span>{statusMeta.ctaLabel}</span>
              </button>
            </m.article>
          ))}
        </div>
      </div>

      {/* Portfolio Simulation Mode Modal */}
      <AnimatePresence>
        {selectedPlatform && (
          <m.div
            key="livestream-simulation-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.22 }}
            onClick={handleCloseModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="simulation-modal-title"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: prefersReducedMotion ? 0.12 : 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-brass/50 bg-surface-card-dark p-6 text-on-dark shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border-dark pb-4">
                <div>
                  <p className="font-crest text-[11px] tracking-[0.18em] text-brass uppercase">
                    Portfolio Simulation Mode · {selectedPlatform.name}
                  </p>
                  <h3
                    id="simulation-modal-title"
                    className="mt-1 font-display text-2xl font-medium text-on-dark"
                  >
                    Arsitektur Status Siaran Otomatis
                  </h3>
                </div>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={handleCloseModal}
                  aria-label="Tutup dialog simulasi"
                  className="rounded-lg border border-border-dark p-1.5 text-on-dark/75 transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs leading-relaxed text-on-dark/80">
                <p>
                  Tautan siaran pada proyek portofolio ini menggunakan endpoint
                  dummy agar pengunjung maupun Recruiter tidak menemui halaman
                  404. Di produksi, status siaran dikendalikan secara otomatis
                  oleh state machine waktu{" "}
                  <code className="rounded bg-obsidian px-1.5 py-0.5 font-mono text-brass">
                    UPCOMING -&gt; LIVE_TODAY -&gt; CONCLUDED
                  </code>{" "}
                  yang tersinkron dengan Countdown Timer (M04).
                </p>

                {/* Interactive Status Toggle */}
                <div className="rounded-xl border border-border-dark bg-obsidian/70 p-4">
                  <p className="font-crest text-[11px] tracking-[0.14em] text-brass uppercase">
                    Uji Transisi State Secara Langsung
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {phaseOptions.map((option) => {
                      const isActive = simulatedPhase === option.value;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          onClick={() => onSimulatedPhaseChange(option.value)}
                          aria-pressed={isActive}
                          className={`rounded-lg border px-2.5 py-2 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-brass ${
                            isActive
                              ? "border-brass bg-brass font-semibold text-obsidian"
                              : "border-border-dark bg-surface-card-dark text-on-dark/85 hover:border-brass/60"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-border-dark bg-obsidian/50 p-3">
                  <p className="text-[10px] text-on-dark/60 uppercase">
                    URL Target Konfigurasi
                  </p>
                  <p className="mt-1 font-mono text-[11px] break-all text-brass">
                    {selectedPlatform.url}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="min-h-10 rounded-xl border border-border-dark px-4 py-2 text-xs font-medium text-on-dark transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
                >
                  Tutup Simulasi
                </button>
                <a
                  href={selectedPlatform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-brass-hover focus-visible:outline-2 focus-visible:outline-brass"
                >
                  <span>Buka Tautan Dummy</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </a>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
