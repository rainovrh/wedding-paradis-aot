"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AudioProvider } from "@/components/providers/AudioContext";
import { GuestProvider } from "@/components/providers/GuestContext";
import { LightboxProvider } from "@/components/providers/LightboxContext";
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

const LightboxModal = dynamic(
  () =>
    import("@/components/sections/LightboxModal").then(
      (mod) => mod.LightboxModal
    ),
  { ssr: false }
);

const GallerySection = dynamic(
  () =>
    import("@/components/sections/GallerySection").then(
      (mod) => mod.GallerySection
    ),
  {
    loading: () => (
      <section
        aria-label="Memuat Galeri Pre-Wedding"
        className="min-h-[640px] border-t border-border-light bg-parchment px-4 py-16 sm:px-8 sm:py-24"
      />
    ),
  }
);

const RsvpSection = dynamic(
  () =>
    import("@/components/sections/RsvpSection").then(
      (mod) => mod.RsvpSection
    ),
  {
    loading: () => (
      <section
        id="rsvp-section"
        aria-label="Memuat Formulir RSVP"
        className="min-h-[520px] border-t border-border-light bg-parchment px-4 py-16 sm:px-8 sm:py-24"
      />
    ),
  }
);

const WishesSection = dynamic(
  () =>
    import("@/components/sections/WishesSection").then(
      (mod) => mod.WishesSection
    ),
  {
    loading: () => (
      <section
        id="wishes-section"
        aria-label="Memuat Buku Tamu"
        className="min-h-[520px] border-t border-border-dark bg-obsidian px-4 py-16 sm:px-8 sm:py-24"
      />
    ),
  }
);

const DigitalGiftSection = dynamic(
  () =>
    import("@/components/sections/DigitalGiftSection").then(
      (mod) => mod.DigitalGiftSection
    ),
  {
    loading: () => (
      <section
        aria-label="Memuat Amplop Digital"
        className="min-h-[520px] border-t border-border-light bg-parchment px-4 py-16 sm:px-8 sm:py-24"
      />
    ),
  }
);

interface WeddingPageShellProps {
  sanitizedGuestName: string;
}

/**
 * Orchestrates global Guest, Audio, Lightbox, and Toast contexts along with
 * all 11 interactive wedding modules (M01–M11) following Section 5.4 of
 * ARCHITECTURE.md, with code-splitting for below-the-fold sections.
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
          <LightboxProvider>
            <CoverOverlay />
            <AudioController />
            <LightboxModal />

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
              <GallerySection />
              <LiveStreamSection
                simulatedPhase={simulatedPhase}
                onSimulatedPhaseChange={setSimulatedPhase}
              />
              <RsvpSection />
              <WishesSection />
              <DigitalGiftSection />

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
          </LightboxProvider>
        </AudioProvider>
      </GuestProvider>
    </ToastProvider>
  );
}
