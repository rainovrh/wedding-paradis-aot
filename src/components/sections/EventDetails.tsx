"use client";

import { m, useReducedMotion } from "framer-motion";
import { Calendar, Clock, Compass, MapPin } from "lucide-react";
import { MapCalendarActions } from "@/components/sections/MapCalendarActions";
import { weddingConfig } from "@/config/wedding";
import type { EventSession } from "@/types/wedding";

interface CeremonyCardProps {
  session: EventSession;
  prefersReducedMotion: boolean;
}

function CeremonyCard({ session, prefersReducedMotion }: CeremonyCardProps) {
  return (
    <m.article
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="flex flex-col justify-between rounded-2xl border border-brass/30 bg-surface-card-dark p-6 sm:p-8"
    >
      <div>
        <p className="font-crest text-[11px] tracking-[0.2em] text-brass uppercase">
          {session.loreTitle}
        </p>
        <h3 className="mt-2 font-display text-3xl font-medium tracking-tight text-on-dark">
          {session.title}
        </h3>

        <dl className="mt-6 space-y-3.5 border-t border-border-dark pt-5 text-sm">
          <div className="flex items-start gap-3">
            <Calendar
              className="mt-0.5 h-4 w-4 shrink-0 text-brass"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div>
              <dt className="sr-only">Tanggal Acara</dt>
              <dd className="font-medium text-on-dark">{session.dateLabel}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-brass"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div>
              <dt className="sr-only">Waktu Pelaksanaan</dt>
              <dd className="font-mono text-sm tabular-nums text-brass">
                {session.timeLabel}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-brass"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <dt className="sr-only">Lokasi</dt>
              <dd className="font-medium text-on-dark">{session.venueName}</dd>
              <dd className="text-xs leading-relaxed text-on-dark/75">
                {session.venueAddress}
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </m.article>
  );
}

/**
 * [M04] Dual ceremony details (Akad & Resepsi) with explicit WIB timezone,
 * cartographic venue coordinates, and integrated [M05] Maps & Calendar actions.
 */
export function EventDetails() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="event-details-heading"
      className="bg-obsidian px-4 pt-4 pb-16 text-on-dark sm:px-8 sm:pb-24"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <h2 id="event-details-heading" className="sr-only">
          Detail Waktu &amp; Lokasi Acara
        </h2>

        {/* Dual Ceremony Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <CeremonyCard
            session={weddingConfig.events.akad}
            prefersReducedMotion={prefersReducedMotion}
          />
          <CeremonyCard
            session={weddingConfig.events.resepsi}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Cartographic Venue & Navigation Card */}
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="rounded-2xl border border-brass/30 bg-surface-card-dark p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col gap-3 border-b border-border-dark pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-crest text-[11px] tracking-[0.2em] text-brass uppercase">
                {weddingConfig.venue.districtLabel}
              </p>
              <h3 className="font-display text-2xl font-medium text-on-dark sm:text-3xl">
                {weddingConfig.venue.name}
              </h3>
              <p className="text-sm text-on-dark/80">
                {weddingConfig.venue.address}
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-border-dark bg-obsidian/70 px-3.5 py-1.5 font-mono text-xs tabular-nums text-brass sm:self-auto">
              <Compass className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              <span>{weddingConfig.venue.coordinatesLabel}</span>
            </div>
          </div>

          <MapCalendarActions />
        </m.div>
      </div>
    </section>
  );
}
