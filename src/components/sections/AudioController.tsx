"use client";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Disc3, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "@/components/providers/AudioContext";
import { useGuest } from "@/components/providers/GuestContext";

/**
 * [M03] Persistent floating audio control with rotating crest/vinyl emblem,
 * safe-area bottom spacing, reduced-motion respect, and non-intrusive
 * autoplay-blocked prompt.
 */
export function AudioController() {
  const { isInvitationOpened } = useGuest();
  const { isPlaying, autoplayBlocked, toggleAudio } = useAudio();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isInvitationOpened && (
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed right-4 z-40 flex items-center gap-2.5 sm:right-6"
          style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <AnimatePresence>
            {autoplayBlocked && !isPlaying && (
              <m.button
                type="button"
                onClick={toggleAudio}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.25 }}
                className="rounded-full border border-brass/50 bg-obsidian/92 px-3.5 py-2 text-xs font-medium text-on-dark shadow-lg backdrop-blur-md transition-colors hover:border-brass-hover hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                Ketuk untuk memutar musik
              </m.button>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={toggleAudio}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "Jeda musik latar" : "Putar musik latar"}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-brass/60 bg-obsidian/90 text-brass shadow-xl backdrop-blur-md transition-colors hover:border-brass-hover hover:bg-surface-card-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
          >
            <span
              className={`inline-flex items-center justify-center ${
                isPlaying && !prefersReducedMotion
                  ? "animate-[spin_7s_linear_infinite]"
                  : ""
              }`}
            >
              {isPlaying ? (
                <Disc3 className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              ) : autoplayBlocked ? (
                <Volume2 className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <VolumeX className="h-5 w-5 text-on-dark/70" strokeWidth={1.6} aria-hidden="true" />
              )}
            </span>

            {isPlaying && (
              <span
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-obsidian bg-brass"
                aria-hidden="true"
              />
            )}
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
