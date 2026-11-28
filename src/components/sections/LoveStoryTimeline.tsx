"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";
import type { LoveStoryChapter } from "@/types/wedding";

interface TimelineChapterCardProps {
  chapter: LoveStoryChapter;
  isExpanded: boolean;
  onToggle: (id: string) => void;
  prefersReducedMotion: boolean;
}

function TimelineChapterCard({
  chapter,
  isExpanded,
  onToggle,
  prefersReducedMotion,
}: TimelineChapterCardProps) {
  const [imgError, setImgError] = useState(false);
  const panelId = `story-panel-${chapter.id}`;
  const buttonId = `story-trigger-${chapter.id}`;

  return (
    <div className="relative pl-10 sm:pl-14">
      {/* Timeline axis milestone marker */}
      <span
        aria-hidden="true"
        className={`absolute top-6 left-2.5 flex h-4 w-4 items-center justify-center rounded-full border transition-colors sm:left-4.5 ${
          isExpanded
            ? "border-crimson bg-brass shadow-xs"
            : "border-brass/70 bg-parchment"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isExpanded ? "bg-obsidian" : "bg-brass"
          }`}
        />
      </span>

      <article className="overflow-hidden rounded-2xl border border-border-light bg-surface-card-light shadow-xs transition-colors hover:border-brass/60">
        <button
          id={buttonId}
          type="button"
          onClick={() => onToggle(chapter.id)}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          className="flex w-full items-start justify-between gap-4 p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald sm:p-6"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-crest text-xs font-medium tracking-[0.16em] text-emerald uppercase">
                Chapter {chapter.chapterNumber} · {chapter.year}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                <MapPin className="h-3 w-3 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                {chapter.location}
              </span>
            </div>
            <h3 className="font-display text-2xl font-medium tracking-tight text-on-light sm:text-3xl">
              {chapter.title}
            </h3>
            <p className="text-sm text-muted">{chapter.subtitle}</p>
          </div>

          <ChevronDown
            className={`mt-1 h-5 w-5 shrink-0 text-emerald transition-transform duration-300 ${
              isExpanded ? "rotate-180" : "rotate-0"
            }`}
            strokeWidth={1.6}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <m.div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="border-t border-border-light px-5 pt-4 pb-6 sm:px-6"
            >
              <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border-light bg-obsidian md:col-span-5">
                  {!imgError ? (
                    <Image
                      src={chapter.imageSrc}
                      alt={chapter.imageAlt}
                      fill
                      sizes="(max-width: 768px) 88vw, 320px"
                      onError={() => setImgError(true)}
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-obsidian text-brass">
                      <WingsCrest size={40} />
                      <span className="font-crest text-[10px] tracking-[0.18em] uppercase">
                        {chapter.year}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3 md:col-span-7">
                  <p className="text-[15px] leading-relaxed text-on-light/90">
                    {chapter.narrative}
                  </p>
                  <p className="font-crest text-[11px] tracking-[0.16em] text-crimson uppercase">
                    Arsip Kronologi Paradis · {chapter.year}
                  </p>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </article>
    </div>
  );
}

/**
 * [M02] Interactive AoT lore timeline (Year 845–857) featuring a scroll-linked
 * progressive vertical SVG spine and expandable milestone cards.
 */
export function LoveStoryTimeline() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [expandedChapters, setExpandedChapters] = useState<
    Record<string, boolean>
  >({
    "chapter-845": true,
  });

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const handleToggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  return (
    <section
      aria-labelledby="love-story-heading"
      className="border-t border-border-light bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Kronologi Perjalanan · 845 – 857
          </p>
          <h2
            id="love-story-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Kisah Cinta di Balik Dinding
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Sentuh setiap bab kronologi untuk membuka kembali catatan perjalanan
            kami dari kabin Shiganshina hingga hari persatuan.
          </p>
          <ScarfDivider className="mt-7" />
        </div>

        {/* Progressive SVG Timeline Track + Chapter List */}
        <div ref={timelineRef} className="relative mt-14 space-y-6">
          {/* Background track + animated SVG progress line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 bottom-4 left-4 w-1 sm:left-6"
          >
            <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-brass/25" />
            <svg
              viewBox="0 0 4 100"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              {prefersReducedMotion ? (
                <path
                  d="M 2 0 L 2 100"
                  stroke="#C5A059"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                />
              ) : (
                <m.path
                  d="M 2 0 L 2 100"
                  stroke="#C5A059"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  style={{ pathLength }}
                />
              )}
            </svg>
          </div>

          {weddingConfig.loveStory.map((chapter) => (
            <TimelineChapterCard
              key={chapter.id}
              chapter={chapter}
              isExpanded={Boolean(expandedChapters[chapter.id])}
              onToggle={handleToggleChapter}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
