"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useLightbox } from "@/components/providers/LightboxContext";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";

const emptySubscribe = () => () => {};
const SWIPE_THRESHOLD_PX = 50;

/**
 * [M07] Accessible React Portal Lightbox supporting gallery browsing & QRIS
 * enlargement, GPU transform 1x/2x zoom, focus trap, keyboard navigation, and
 * horizontal touch swipe gestures.
 */
export function LightboxModal() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const prefersReducedMotion = Boolean(useReducedMotion());

  const {
    isOpen,
    mode,
    activeIndex,
    singleItem,
    zoomLevel,
    totalGalleryItems,
    closeLightbox,
    nextItem,
    prevItem,
    toggleZoom,
  } = useLightbox();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const currentGalleryItem = weddingConfig.gallery[activeIndex];
  const displayMedia =
    mode === "single" && singleItem
      ? {
          src: singleItem.src,
          alt: singleItem.alt,
          eyebrow: singleItem.subtitle ?? "QRIS Paradis Digital Gift",
          caption: singleItem.title,
          isLightBackdrop: true,
        }
      : {
          src: currentGalleryItem.src,
          alt: currentGalleryItem.alt,
          eyebrow: currentGalleryItem.loreDate,
          caption: currentGalleryItem.caption,
          isLightBackdrop: false,
        };

  const hasImageError = failedSrc === displayMedia.src;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (mode === "gallery") {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          nextItem();
          return;
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          prevItem();
          return;
        }
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusableNodes = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusableNodes.length === 0) {
          return;
        }

        const firstEl = focusableNodes[0];
        const lastEl = focusableNodes[focusableNodes.length - 1];
        const activeEl = document.activeElement as HTMLElement | null;

        if (event.shiftKey && (activeEl === firstEl || !dialogRef.current.contains(activeEl))) {
          event.preventDefault();
          lastEl.focus();
        } else if (!event.shiftKey && activeEl === lastEl) {
          event.preventDefault();
          firstEl.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, mode, closeLightbox, nextItem, prevItem]);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) {
      return;
    }
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (
      mode !== "gallery" ||
      zoomLevel !== 1 ||
      !touchStartRef.current ||
      event.changedTouches.length === 0
    ) {
      touchStartRef.current = null;
      return;
    }

    const endTouch = event.changedTouches[0];
    const deltaX = endTouch.clientX - touchStartRef.current.x;
    const deltaY = Math.abs(endTouch.clientY - touchStartRef.current.y);
    touchStartRef.current = null;

    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX && Math.abs(deltaX) > deltaY) {
      if (deltaX < 0) {
        nextItem();
      } else {
        prevItem();
      }
    }
  };

  if (!isClient) {
    return null;
  }

  const counterLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    totalGalleryItems
  ).padStart(2, "0")}`;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <m.div
          ref={dialogRef}
          key="paradis-lightbox-portal"
          role="dialog"
          aria-modal="true"
          aria-label={displayMedia.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.22 }}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[70] flex min-h-dvh-safe flex-col justify-between bg-obsidian/95 p-4 text-on-dark backdrop-blur-md sm:p-6"
        >
          {/* Top Control Bar */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              {mode === "gallery" ? (
                <span className="rounded-full border border-brass/40 bg-surface-card-dark px-3 py-1 font-mono text-xs tabular-nums text-brass">
                  {counterLabel}
                </span>
              ) : (
                <span className="rounded-full border border-brass/40 bg-surface-card-dark px-3 py-1 font-crest text-[11px] tracking-[0.16em] text-brass uppercase">
                  QRIS Digital
                </span>
              )}
              <span className="hidden font-crest text-xs tracking-[0.16em] text-on-dark/80 uppercase sm:inline">
                {displayMedia.eyebrow}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleZoom}
                aria-pressed={zoomLevel === 2}
                aria-label={
                  zoomLevel === 2
                    ? "Perkecil tampilan ke 1x"
                    : "Perbesar tampilan ke 2x"
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-dark bg-surface-card-dark px-3.5 py-2 font-mono text-xs text-on-dark transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
              >
                {zoomLevel === 2 ? (
                  <ZoomOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ZoomIn className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{zoomLevel}x</span>
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-dark bg-surface-card-dark text-on-dark transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-brass"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Image Stage */}
          <div className="relative mx-auto my-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden py-4">
            {mode === "gallery" && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  prevItem();
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-1 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-brass/40 bg-obsidian/80 text-brass backdrop-blur-sm transition-colors hover:border-brass hover:bg-brass hover:text-obsidian focus-visible:outline-2 focus-visible:outline-brass sm:left-3"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}

            <div
              onClick={(event) => event.stopPropagation()}
              className={`relative flex max-h-[70vh] w-full max-w-3xl items-center justify-center overflow-hidden rounded-2xl border border-brass/30 ${
                displayMedia.isLightBackdrop ? "bg-white p-6" : "bg-surface-card-dark"
              }`}
            >
              {!hasImageError ? (
                <div
                  className={`relative flex h-[62vh] max-h-[560px] w-full items-center justify-center transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    zoomLevel === 2 ? "scale-200 cursor-zoom-out" : "scale-100 cursor-zoom-in"
                  }`}
                  onClick={toggleZoom}
                >
                  <Image
                    src={displayMedia.src}
                    alt={displayMedia.alt}
                    fill
                    sizes="(max-width: 768px) 92vw, 768px"
                    onError={() => setFailedSrc(displayMedia.src)}
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-72 w-full flex-col items-center justify-center gap-3 p-6 text-center text-brass">
                  <WingsCrest size={52} />
                  <p className="font-crest text-xs tracking-[0.18em] uppercase">
                    Arsip Foto Sedang Dimuat Ulang
                  </p>
                </div>
              )}
            </div>

            {mode === "gallery" && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  nextItem();
                }}
                aria-label="Foto berikutnya"
                className="absolute right-1 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-brass/40 bg-obsidian/80 text-brass backdrop-blur-sm transition-colors hover:border-brass hover:bg-brass hover:text-obsidian focus-visible:outline-2 focus-visible:outline-brass sm:right-3"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Caption Footer */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto w-full max-w-2xl text-center"
          >
            <p className="font-crest text-[11px] tracking-[0.18em] text-brass uppercase sm:hidden">
              {displayMedia.eyebrow}
            </p>
            <p className="mt-1 font-display text-lg italic text-on-dark/95 sm:text-xl">
              {displayMedia.caption}
            </p>
            {mode === "gallery" && (
              <p className="mt-1 font-mono text-[10px] text-on-dark/60">
                Geser layar atau gunakan tombol panah keyboard · Tekan Esc untuk menutup
              </p>
            )}
          </div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
