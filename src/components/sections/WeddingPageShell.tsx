"use client";

import { useState } from "react";
import { AudioProvider } from "@/components/providers/AudioContext";
import { GuestProvider } from "@/components/providers/GuestContext";
import { AudioController } from "@/components/sections/AudioController";
import { CountdownTimer } from "@/components/sections/CountdownTimer";
import { CoupleProfile } from "@/components/sections/CoupleProfile";
import { CoverOverlay } from "@/components/sections/CoverOverlay";
import { EventDetails } from "@/components/sections/EventDetails";
import { EventProtocol } from "@/components/sections/EventProtocol";
import { LiveStreamSection } from "@/components/sections/LiveStreamSection";
import { LoveStoryTimeline } from "@/components/sections/LoveStoryTimeline";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { ToastProvider } from "@/components/ui/Toast";
import { weddingConfig } from "@/config/wedding";
import type { EventPhase } from "@/types/wedding";

interface WeddingPageShellProps {
  sanitizedGuestName: string;
}

/**
 * Orchestrates global Guest, Audio, and Toast contexts along with the
 * interactive wedding modules implemented through Sprint 3 (M01–M06, M11).
 */
export function WeddingPageShell({
  sanitizedGuestName,
}: WeddingPageShellProps) {
  const [simulatedPhase, setSimulatedPhase] = useState<EventPhase | null>(null);

  return (
    <ToastProvider>
      <GuestProvider
        initialGuestName={sanitizedGuestName}
        defaultScrollLocked={true}
      >
        <AudioProvider>
          <CoverOverlay />
          <AudioController />

          <main
            id="main-content"
            tabIndex={-1}
            className="min-h-dvh-safe w-full outline-none"
          >
            <CoupleProfile />
            <LoveStoryTimeline />
            <CountdownTimer
              simulatedPhase={simulatedPhase}
              onResetSimulation={() => setSimulatedPhase(null)}
            />
            <EventDetails />
            <EventProtocol />
            <LiveStreamSection
              simulatedPhase={simulatedPhase}
              onSimulatedPhaseChange={setSimulatedPhase}
            />

            <footer className="border-t border-border-dark bg-obsidian px-4 py-12 text-center text-on-dark">
              <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
                <WingsCrest size={42} className="text-brass/80" />
                <p className="font-display text-2xl font-medium">
                  {weddingConfig.coupleHeadline}
                </p>
                <p className="font-crest text-[11px] tracking-[0.2em] text-brass/85 uppercase">
                  {weddingConfig.weddingDateLabel} ·{" "}
                  {weddingConfig.venue.districtLabel}
                </p>
              </div>
            </footer>
          </main>
        </AudioProvider>
      </GuestProvider>
    </ToastProvider>
  );
}
