"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useAudio } from "@/components/providers/AudioContext";
import { useGuest } from "@/components/providers/GuestContext";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";

/**
 * [M01] Full-viewport interactive wedding cover with Wings of Freedom wax seal,
 * personalized `?to=` guest greeting, synchronous audio unlock on click, and
 * GPU-composited curtain reveal transition.
 */
export function CoverOverlay() {
  const { guestName, isInvitationOpened, openInvitation } = useGuest();
  const { playWithFadeIn } = useAudio();
  const prefersReducedMotion = useReducedMotion();
  const [heroError, setHeroError] = useState(false);

  const handleOpenInvitation = () => {
    // Must execute synchronously within the user click stack for iOS/Chrome autoplay policy.
    playWithFadeIn();
    openInvitation();
  };

  const handleExitComplete = () => {
    const mainElement = document.getElementById("main-content");
    if (mainElement) {
      mainElement.focus({ preventScroll: true });
    }
  };

  return (
    <AnimatePresence initial={false} onExitComplete={handleExitComplete}>
      {!isInvitationOpened && (
        <m.section
          key="wedding-cover-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cover-couple-heading"
          initial={false}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.15 } }
              : {
                  opacity: 0,
                  clipPath: "inset(0% 0% 100% 0%)",
                  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                }
          }
          className="fixed inset-0 z-50 min-h-dvh-safe overflow-hidden bg-obsidian text-on-dark"
        >
          {/* Background cover hero photograph */}
          {!heroError && (
            <Image
              src={weddingConfig.coverHeroSrc}
              alt="Latar sampul pernikahan Eren Yeager dan Mikasa Ackerman"
              fill
              priority
              quality={70}
              sizes="100vw"
              onError={() => setHeroError(true)}
              className="object-cover object-center opacity-50"
            />
          )}

          {/* Editorial dark gradient scrim for accessible typography contrast */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/55 to-obsidian/95"
            aria-hidden="true"
          />

          {/* Subtle golden editorial frame */}
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border border-brass/25 sm:inset-6"
            aria-hidden="true"
          />

          {/* Centered cover composition */}
          <div className="relative z-10 mx-auto flex min-h-dvh-safe max-w-2xl flex-col items-center justify-between px-6 py-10 text-center sm:py-14">
            {/* Top Seal Header */}
            <div className="flex flex-col items-center gap-3">
              <WingsCrest size={64} className="text-brass" />
              <p className="font-crest text-[11px] tracking-[0.24em] text-brass uppercase">
                The Sacred Union · Distrik Mitras
              </p>
            </div>

            {/* Center Couple Monogram & Headline */}
            <div className="my-auto flex flex-col items-center py-6">
              <p className="font-crest text-xs tracking-[0.22em] text-on-dark/75 uppercase">
                The Wedding Celebration of
              </p>
              <h1
                id="cover-couple-heading"
                className="mt-3 font-display text-5xl font-medium tracking-tight text-on-dark sm:text-7xl"
              >
                Eren <span className="italic text-brass">&amp;</span> Mikasa
              </h1>
              <p className="mt-3 font-display text-lg italic text-on-dark/85 sm:text-xl">
                {weddingConfig.weddingDateLabel}
              </p>
              <ScarfDivider className="mt-5 max-w-xs" />
            </div>

            {/* Personalized Guest Card & Wax Seal CTA */}
            <div className="w-full max-w-md rounded-2xl border border-brass/30 bg-surface-card-dark/80 px-5 py-6 backdrop-blur-md sm:px-7">
              <p className="font-crest text-[11px] tracking-[0.18em] text-brass uppercase">
                Kepada Yth. Saudara/i
              </p>
              <p className="mt-1.5 font-display text-2xl font-medium text-on-dark sm:text-3xl">
                {guestName}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-on-dark/75">
                Surat Undangan Resmi dari Balik Dinding Rose
              </p>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-brass bg-brass px-7 py-3 text-sm font-semibold tracking-wide text-obsidian shadow-lg transition-colors hover:border-brass-hover hover:bg-brass-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:w-auto"
              >
                <MailOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Buka Segel Undangan</span>
              </button>
            </div>
          </div>
        </m.section>
      )}
    </AnimatePresence>
  );
}
