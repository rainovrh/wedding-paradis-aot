"use client";

import { m, useReducedMotion } from "framer-motion";
import { Baby, Car, Check, Palette, ShieldCheck } from "lucide-react";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { useToast } from "@/components/ui/Toast";
import { weddingConfig } from "@/config/wedding";
import { useClipboard } from "@/hooks/useClipboard";
import type { DressCodeSwatch } from "@/types/wedding";

function getGuidelineIcon(id: string) {
  switch (id) {
    case "children":
      return <Baby className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />;
    case "parking":
      return <Car className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />;
    default:
      return <ShieldCheck className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />;
  }
}

/**
 * [M06] Event etiquette & dress code guide on Paradis Parchment featuring
 * interactive copyable color swatches with accessible text labels.
 */
export function EventProtocol() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { copy, copiedKey, error } = useClipboard();
  const { showToast } = useToast();

  const handleCopySwatch = async (swatch: DressCodeSwatch) => {
    const ok = await copy(`${swatch.name} (${swatch.hex})`, swatch.id);
    if (ok) {
      showToast({
        title: `Warna ${swatch.name} Disalin`,
        description: `${swatch.hex} — ${swatch.description}`,
        tone: "success",
      });
    } else {
      showToast({
        title: "Gagal Menyalin Otomatis",
        description: error ?? "Salin kode warna secara manual.",
        tone: "warning",
      });
    }
  };

  return (
    <section
      aria-labelledby="protocol-heading"
      className="border-t border-border-light bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Panduan Tamu Kehormatan
          </p>
          <h2
            id="protocol-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Protokol &amp; Busana Acara
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Ringkasan kenyamanan untuk menjaga kekhidmatan prosesi di Distrik
            Mitras sepanjang hari bahagia.
          </p>
          <ScarfDivider className="mt-7" />
        </div>

        {/* 2x2 Structured Protocol Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Card 1: Dress Code + Interactive Swatches */}
          <m.article
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col justify-between rounded-2xl border border-border-light bg-surface-card-light p-6 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="font-crest text-[11px] tracking-[0.16em] text-emerald uppercase">
                  Paradis Earth &amp; Evening Formal
                </span>
                <Palette
                  className="h-5 w-5 text-emerald"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-2 font-display text-2xl font-medium text-on-light">
                Panduan Busana (Dress Code)
              </h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                {weddingConfig.protocol.dressCodeNote}
              </p>
            </div>

            {/* 5 Interactive Color Swatches */}
            <div className="mt-5 border-t border-border-light pt-4">
              <p className="mb-3 font-mono text-[11px] text-muted">
                Ketuk palet untuk menyalin kode warna:
              </p>
              <div className="grid grid-cols-5 gap-2">
                {weddingConfig.protocol.swatches.map((swatch) => {
                  const isCopied = copiedKey === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => void handleCopySwatch(swatch)}
                      aria-label={`Salin warna dress code ${swatch.name} ${swatch.hex} (${swatch.loreLabel}) — ${swatch.description}`}
                      className="group flex flex-col items-center rounded-xl p-1.5 text-center transition-colors hover:bg-parchment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
                    >
                      <span
                        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-on-light/20 shadow-xs transition-transform group-hover:scale-105"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      >
                        {isCopied && (
                          <Check
                            className={`h-4 w-4 ${
                              swatch.id === "sand"
                                ? "text-obsidian"
                                : "text-on-dark"
                            }`}
                            strokeWidth={2.25}
                          />
                        )}
                      </span>
                      <span className="mt-1.5 text-[10px] leading-tight font-medium text-on-light">
                        {swatch.name}
                      </span>
                      <span className="font-mono text-[9px] text-muted">
                        {swatch.hex}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </m.article>

          {/* Cards 2–4: Children, Parking, Guest Comfort */}
          {weddingConfig.protocol.guidelines.map((item) => (
            <m.article
              key={item.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col justify-between rounded-2xl border border-border-light bg-surface-card-light p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-crest text-[11px] tracking-[0.16em] text-emerald uppercase">
                    {item.loreTag}
                  </span>
                  {getGuidelineIcon(item.id)}
                </div>
                <h3 className="mt-2 font-display text-2xl font-medium text-on-light">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.summary}
                </p>
              </div>
              <p className="mt-6 border-t border-border-light pt-3 font-crest text-[10px] tracking-[0.18em] text-crimson uppercase">
                Mitras Hospitality Protocol
              </p>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}
