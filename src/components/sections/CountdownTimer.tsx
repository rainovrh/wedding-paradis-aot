"use client";

import { m, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";
import { useCountdown } from "@/hooks/useCountdown";
import type { EventPhase } from "@/types/wedding";

interface CountdownTimerProps {
  simulatedPhase?: EventPhase | null;
  onResetSimulation?: () => void;
}

interface TimeUnitBox {
  label: string;
  value: string;
}

/**
 * [M04] Hydration-safe real-time countdown section anchored to WIB (+07:00)
 * displaying UPCOMING, LIVE_TODAY, and CONCLUDED states with tabular numbers.
 */
export function CountdownTimer({
  simulatedPhase = null,
  onResetSimulation,
}: CountdownTimerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { days, hours, minutes, seconds, phase } = useCountdown(
    weddingConfig.countdownTargetIso,
    weddingConfig.eventEndIso,
    simulatedPhase
  );

  const units: TimeUnitBox[] = [
    { label: "Hari", value: days },
    { label: "Jam", value: hours },
    { label: "Menit", value: minutes },
    { label: "Detik", value: seconds },
  ];

  return (
    <section
      aria-labelledby="countdown-heading"
      className="border-t border-border-dark bg-obsidian px-4 pt-16 pb-10 text-on-dark sm:px-8 sm:pt-24 sm:pb-12"
    >
      <div className="mx-auto max-w-4xl text-center">
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col items-center"
        >
          <WingsCrest size={48} className="text-brass" />
          <p className="mt-4 font-crest text-xs tracking-[0.22em] text-brass uppercase">
            Menuju Hari Pembebasan &amp; Persatuan
          </p>
          <h2
            id="countdown-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-dark sm:text-5xl"
          >
            Detik Menuju Ikrar Suci
          </h2>
          <p className="mt-2 font-display text-lg italic text-on-dark/80">
            {weddingConfig.weddingDateLabel} · Mulai 08:00 WIB
          </p>
          <ScarfDivider className="mt-6 max-w-sm" />
        </m.div>

        {/* Simulated State Indicator when Recruiter previews state in M11 */}
        {simulatedPhase && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-brass/50 bg-brass/10 px-3.5 py-1 font-mono text-[11px] text-brass">
              Simulasi Fase Aktif: {simulatedPhase}
            </span>
            {onResetSimulation && (
              <button
                type="button"
                onClick={onResetSimulation}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-dark px-3 py-1 text-[11px] text-on-dark/80 transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                Kembali ke Real-Time
              </button>
            )}
          </div>
        )}

        {/* Countdown Grid */}
        <div
          className="mx-auto mt-10 grid max-w-2xl grid-cols-4 gap-2.5 sm:gap-5"
          role="timer"
          aria-live="off"
          aria-label="Hitung mundur menuju acara pernikahan"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center justify-center rounded-2xl border border-brass/30 bg-surface-card-dark px-2 py-4 shadow-sm sm:px-4 sm:py-6"
            >
              <span className="font-mono text-3xl font-medium tracking-tight tabular-nums text-on-dark sm:text-5xl">
                {unit.value}
              </span>
              <span className="mt-1.5 font-crest text-[10px] tracking-[0.18em] text-brass uppercase sm:text-xs">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Dynamic Event Phase Banner */}
        <div className="mt-8 flex justify-center">
          {phase === "LIVE_TODAY" ? (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-crimson/70 bg-crimson/15 px-5 py-2 text-xs font-medium text-on-dark sm:text-sm">
              <span
                className={`h-2 w-2 rounded-full bg-crimson ${
                  prefersReducedMotion ? "" : "animate-pulse"
                }`}
                aria-hidden="true"
              />
              <span className="font-crest tracking-[0.12em] uppercase">
                Hari Ini — Lonceng Mitras Berdentang
              </span>
            </div>
          ) : phase === "CONCLUDED" ? (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-brass/40 bg-surface-card-dark px-5 py-2 text-xs text-on-dark/85 sm:text-sm">
              <span className="font-display italic">
                Terima Kasih Telah Menjadi Bagian dari Sejarah Kami
              </span>
            </div>
          ) : (
            <p className="font-mono text-[11px] tracking-wide text-on-dark/70">
              Waktu tersisa disinkronkan ke Zona Waktu Indonesia Barat (WIB / UTC+7)
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
