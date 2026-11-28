"use client";

import { useGuest } from "@/components/providers/GuestContext";

/**
 * Interactive Sprint 1 inspection control for verifying `GuestContext` state
 * and `document.body[data-scroll-locked]` behavior.
 */
export function GuestContextDebugCard() {
  const {
    guestName,
    isInvitationOpened,
    isScrollLocked,
    openInvitation,
    setScrollLockEnabled,
  } = useGuest();

  return (
    <div className="rounded-xl border border-border-dark bg-surface-card-dark p-5 text-on-dark">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-crest text-xs tracking-[0.16em] text-brass uppercase">
            Live GuestContext State
          </p>
          <p className="font-display text-2xl font-medium text-on-dark">
            Yth. {guestName}
          </p>
          <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs text-on-dark/75">
            <span>
              isInvitationOpened:{" "}
              <strong className="text-brass">
                {String(isInvitationOpened)}
              </strong>
            </span>
            <span>
              body[data-scroll-locked]:{" "}
              <strong className="text-brass">{String(isScrollLocked)}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setScrollLockEnabled(!isScrollLocked)}
            className="rounded-lg border border-brass/50 px-3.5 py-2 text-xs font-medium text-brass transition-colors hover:border-brass-hover hover:bg-brass/10"
          >
            {isScrollLocked ? "Matikan Scroll Lock" : "Simulasikan Scroll Lock"}
          </button>
          {isScrollLocked && (
            <button
              type="button"
              onClick={openInvitation}
              className="rounded-lg bg-brass px-3.5 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-brass-hover"
            >
              Buka Undangan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
