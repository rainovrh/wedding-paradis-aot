"use client";

import { useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "framer-motion";
import { Expand } from "lucide-react";
import { useLightbox } from "@/components/providers/LightboxContext";
import { LiteVideoFacade } from "@/components/sections/LiteVideoFacade";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";
import type { GalleryItem } from "@/types/wedding";

interface GalleryTileProps {
  item: GalleryItem;
  index: number;
  prefersReducedMotion: boolean;
  onSelect: (index: number, triggerEl: HTMLButtonElement) => void;
}

function GalleryTile({
  item,
  index,
  prefersReducedMotion,
  onSelect,
}: GalleryTileProps) {
  const [hasError, setHasError] = useState(false);
  const isLandscape = item.aspectRatio === "16/9";

  return (
    <m.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={isLandscape ? "col-span-2" : "col-span-1"}
    >
      <button
        type="button"
        onClick={(event) => onSelect(index, event.currentTarget)}
        aria-label={`Buka galeri ${item.caption} (${item.loreDate})`}
        className={`group relative block w-full overflow-hidden rounded-2xl border border-border-light bg-obsidian text-left shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald ${
          isLandscape ? "aspect-[16/9]" : "aspect-[3/4] md:h-full"
        }`}
      >
        {!hasError ? (
          <Image
            src={item.src}
            alt={item.alt}
            fill
            loading="lazy"
            sizes={
              isLandscape
                ? "(max-width: 768px) 94vw, 520px"
                : "(max-width: 768px) 46vw, 260px"
            }
            onError={() => setHasError(true)}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-obsidian p-4 text-center text-brass">
            <WingsCrest size={38} />
            <p className="font-crest text-[10px] tracking-[0.16em] text-on-dark/80 uppercase">
              Arsip Foto Sedang Dimuat Ulang
            </p>
          </div>
        )}

        {/* Editorial caption overlay on hover/focus */}
        <div
          className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/20 p-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-4"
          aria-hidden="true"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center self-end rounded-full border border-brass/50 bg-obsidian/70 text-brass backdrop-blur-sm">
            <Expand className="h-3.5 w-3.5" strokeWidth={1.75} />
          </span>

          <div>
            <p className="font-crest text-[10px] tracking-[0.16em] text-brass uppercase">
              {item.loreDate}
            </p>
            <p className="mt-0.5 line-clamp-2 font-display text-sm italic text-on-dark sm:text-base">
              {item.caption}
            </p>
          </div>
        </div>
      </button>
    </m.div>
  );
}

/**
 * [M07] Pre-wedding gallery section on Paradis Parchment featuring a lazy
 * local MP4 video facade highlight and a zero-CLS responsive Bento grid.
 */
export function GallerySection() {
  const { openGallery } = useLightbox();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="gallery-heading"
      className="border-t border-border-light bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Arsip Kenangan — Dari Shiganshina Hingga Ujung Laut
          </p>
          <h2
            id="gallery-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Galeri &amp; Film Pre-Wedding
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Potongan bingkai ketenangan yang kami abadikan bersama sebelum hari
            persatuan tiba. Ketuk foto mana saja untuk memperbesar.
          </p>
          <ScarfDivider className="mt-7" />
        </div>

        {/* Featured Pre-Wedding Video Facade */}
        <div className="mt-12">
          <LiteVideoFacade />
        </div>

        {/* Responsive 2-col Mobile / 4-col Desktop Bento Grid */}
        <div className="mt-6 grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {weddingConfig.gallery.map((item, index) => (
            <GalleryTile
              key={item.id}
              item={item}
              index={index}
              prefersReducedMotion={prefersReducedMotion}
              onSelect={(idx, trigger) => openGallery(idx, trigger)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
