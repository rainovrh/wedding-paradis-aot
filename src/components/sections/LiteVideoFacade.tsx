"use client";

import { useState } from "react";
import Image from "next/image";
import { Film, Play, RotateCcw } from "lucide-react";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";

/**
 * [M07] Zero-waste local MP4 video facade. Renders strictly a lightweight WebP
 * poster and play trigger on initial load; mounts `<video>` and emits
 * `aot:media-play` to pause background music only after user interaction.
 */
export function LiteVideoFacade() {
  const [isActivated, setIsActivated] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const emitMediaPlay = () => {
    window.dispatchEvent(new CustomEvent("aot:media-play"));
  };

  const emitMediaPause = () => {
    window.dispatchEvent(new CustomEvent("aot:media-pause"));
  };

  const handleActivate = () => {
    emitMediaPlay();
    setVideoError(false);
    setIsActivated(true);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-brass/35 bg-obsidian shadow-md">
        {!isActivated ? (
          <>
            {!posterError ? (
              <Image
                src={weddingConfig.preweddingVideo.posterSrc}
                alt={`Poster ${weddingConfig.preweddingVideo.title}`}
                fill
                sizes="(max-width: 1024px) 94vw, 896px"
                onError={() => setPosterError(true)}
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-obsidian text-brass">
                <WingsCrest size={56} />
              </div>
            )}

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/35 to-obsidian/55"
              aria-hidden="true"
            />

            <div className="relative z-10 flex h-full w-full flex-col justify-between p-4 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/40 bg-obsidian/75 px-3 py-1 font-crest text-[10px] tracking-[0.16em] text-brass uppercase backdrop-blur-sm">
                  <Film className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  Pre-Wedding Film
                </span>
                <span className="rounded-full border border-border-dark bg-obsidian/75 px-2.5 py-1 font-mono text-[11px] tabular-nums text-on-dark/90 backdrop-blur-sm">
                  {weddingConfig.preweddingVideo.durationLabel}
                </span>
              </div>

              <div className="my-auto flex justify-center">
                <button
                  type="button"
                  onClick={handleActivate}
                  aria-label="Putar video pre-wedding"
                  className="group flex h-16 w-16 items-center justify-center rounded-full border border-brass bg-brass text-obsidian shadow-2xl transition-transform duration-300 hover:scale-105 hover:bg-brass-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass sm:h-20 sm:w-20"
                >
                  <Play
                    className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="text-left">
                <h3 className="font-display text-xl font-medium text-on-dark sm:text-2xl">
                  {weddingConfig.preweddingVideo.title}
                </h3>
                <p className="mt-0.5 text-xs text-on-dark/75">
                  {weddingConfig.preweddingVideo.loreSubtitle}
                </p>
              </div>
            </div>
          </>
        ) : videoError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center text-on-dark">
            <WingsCrest size={48} className="text-brass" />
            <div className="space-y-1">
              <p className="font-display text-xl font-medium">
                Video Teaser Tidak Dapat Diputar
              </p>
              <p className="text-xs text-on-dark/75">
                Peramban atau koneksi Anda menahan pemutaran file MP4 lokal.
              </p>
            </div>
            <button
              type="button"
              onClick={handleActivate}
              className="inline-flex items-center gap-1.5 rounded-full border border-brass px-4 py-2 text-xs font-medium text-brass transition-colors hover:bg-brass hover:text-obsidian focus-visible:outline-2 focus-visible:outline-brass"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Coba Putar Ulang</span>
            </button>
          </div>
        ) : (
          <video
            src={weddingConfig.preweddingVideo.mp4Src}
            poster={weddingConfig.preweddingVideo.posterSrc}
            controls
            autoPlay
            playsInline
            onPlay={emitMediaPlay}
            onPause={emitMediaPause}
            onEnded={emitMediaPause}
            onError={() => setVideoError(true)}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    </div>
  );
}
