"use client";

import { useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  Expand,
  Gift,
  MapPin,
  QrCode,
} from "lucide-react";
import { useLightbox } from "@/components/providers/LightboxContext";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { useToast } from "@/components/ui/Toast";
import { weddingConfig } from "@/config/wedding";
import { useClipboard } from "@/hooks/useClipboard";

/**
 * [M10] Cashless digital gift cards ("Royal Mitras Treasury Card"), scannable
 * QRIS enlargement & download, and physical gift shipping address with 1-click
 * clipboard copy feedback.
 */
export function DigitalGiftSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { copy, copiedKey } = useClipboard();
  const { showToast } = useToast();
  const { openSingleImage } = useLightbox();
  const [qrisError, setQrisError] = useState(false);

  const handleCopy = async (label: string, text: string, key: string) => {
    const ok = await copy(text, key);
    if (ok) {
      showToast({
        title: `${label} Disalin`,
        description: text,
        tone: "success",
      });
    } else {
      showToast({
        title: "Salin Otomatis Diblokir",
        description: `Silakan tekan & tahan teks berikut untuk menyalin manual: ${text}`,
        tone: "warning",
        durationMs: 5500,
      });
    }
  };

  return (
    <section
      aria-labelledby="digital-gift-heading"
      className="border-t border-border-light bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Tanda Kasih &amp; Restu
          </p>
          <h2
            id="digital-gift-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Amplop Digital &amp; Kado
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Doa dan kehadiran Anda adalah hadiah terbaik bagi kami. Apabila
            berkenan mengirimkan tanda kasih secara nirkontak atau kado fisik,
            berikut arsip tujuan resmi kami.
          </p>
          <ScarfDivider className="mt-7" />
        </div>

        {/* Royal Mitras Treasury Bank Cards */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {weddingConfig.gift.accounts.map((account) => {
            const copyKey = `bank-${account.id}`;
            const isCopied = copiedKey === copyKey;
            const plainAccountNumber = account.accountNumber.replace(/\s+/g, "");

            return (
              <m.article
                key={account.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative overflow-hidden rounded-2xl border border-brass/45 bg-surface-card-dark p-6 text-on-dark shadow-lg sm:p-7"
              >
                {/* Metallic subtle glow & crest watermark */}
                <div
                  className="pointer-events-none absolute -top-10 -right-10 opacity-12"
                  aria-hidden="true"
                >
                  <WingsCrest size={160} className="text-brass" />
                </div>

                <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-crest text-[10px] tracking-[0.2em] text-brass uppercase">
                        {account.cardTitle}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-medium text-on-dark">
                        {account.bankName}
                      </h3>
                    </div>
                    <WingsCrest size={34} className="shrink-0 text-brass/85" />
                  </div>

                  <div>
                    <p className="text-[11px] text-on-dark/60 uppercase">
                      Nomor Rekening
                    </p>
                    <p className="mt-1 font-mono text-2xl font-medium tracking-wider tabular-nums text-brass sm:text-[26px]">
                      {account.accountNumber}
                    </p>
                  </div>

                  <div className="flex flex-col gap-4 border-t border-border-dark pt-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[11px] text-on-dark/60">
                        Atas Nama · {account.branch}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold tracking-wide text-on-dark uppercase">
                        {account.accountHolder}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          `Rekening ${account.bankName}`,
                          plainAccountNumber,
                          copyKey
                        )
                      }
                      aria-label={`Salin nomor rekening ${account.bankName} atas nama ${account.accountHolder}`}
                      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-brass bg-brass px-4 py-2 text-xs font-semibold text-obsidian transition-colors hover:border-brass-hover hover:bg-brass-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                    >
                      {isCopied ? (
                        <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      )}
                      <span>{isCopied ? "Tersalin" : "Salin Rekening"}</span>
                    </button>
                  </div>
                </div>
              </m.article>
            );
          })}
        </div>

        {/* QRIS & Physical Shipping Address Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* QRIS Card */}
          <m.article
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col justify-between rounded-2xl border border-border-light bg-surface-card-light p-6 shadow-xs lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-crest text-[11px] tracking-[0.16em] text-emerald uppercase">
                  Cashless QRIS
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-on-light">
                  Pindai Kode QRIS
                </h3>
              </div>
              <QrCode className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />
            </div>

            <div className="my-5 flex flex-col items-center rounded-xl border border-border-light bg-white p-4">
              {!qrisError ? (
                <div className="relative aspect-square w-44 overflow-hidden sm:w-48">
                  <Image
                    src={weddingConfig.gift.qris.imageSrc}
                    alt={`Kode QRIS ${weddingConfig.gift.qris.merchantName}`}
                    fill
                    sizes="192px"
                    onError={() => setQrisError(true)}
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="flex aspect-square w-44 flex-col items-center justify-center gap-2 bg-parchment/50 p-4 text-center text-muted">
                  <QrCode className="h-10 w-10 text-emerald" strokeWidth={1.5} />
                  <p className="text-xs">Gambar QRIS gagal dimuat.</p>
                </div>
              )}

              <p className="mt-3 text-center font-crest text-[11px] tracking-[0.14em] text-on-light uppercase">
                {weddingConfig.gift.qris.merchantName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">
                NMID: {weddingConfig.gift.qris.nmid}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={(event) =>
                  openSingleImage(
                    {
                      src: weddingConfig.gift.qris.imageSrc,
                      alt: `Kode QRIS ${weddingConfig.gift.qris.merchantName}`,
                      title: weddingConfig.gift.qris.merchantName,
                      subtitle: `NMID: ${weddingConfig.gift.qris.nmid}`,
                    },
                    event.currentTarget
                  )
                }
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald/30 bg-parchment/60 px-3 py-2 text-xs font-medium text-emerald transition-colors hover:border-emerald hover:bg-parchment focus-visible:outline-2 focus-visible:outline-emerald"
              >
                <Expand className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Perbesar QRIS</span>
              </button>

              <a
                href={weddingConfig.gift.qris.imageSrc}
                download="qris-eren-mikasa.png"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald bg-emerald px-3 py-2 text-xs font-semibold text-on-dark transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-emerald"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Unduh QRIS</span>
              </a>
            </div>
          </m.article>

          {/* Physical Gift Shipping Address Card */}
          <m.article
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col justify-between rounded-2xl border border-border-light bg-surface-card-light p-6 shadow-xs sm:p-8 lg:col-span-7"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-crest text-[11px] tracking-[0.16em] text-emerald uppercase">
                    Pengiriman Kado Fisik
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium text-on-light sm:text-3xl">
                    Markas Kediaman Ackerman-Yeager
                  </h3>
                </div>
                <Gift className="h-5 w-5 text-emerald" strokeWidth={1.6} aria-hidden="true" />
              </div>

              <div className="rounded-xl border border-border-light bg-parchment/55 p-4 sm:p-5">
                <p className="text-xs font-semibold tracking-wide text-emerald uppercase">
                  Penerima: {weddingConfig.gift.physicalAddress.recipient}
                </p>
                <div className="mt-2.5 flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-crimson"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="text-sm leading-relaxed text-on-light">
                    {weddingConfig.gift.physicalAddress.addressLine}
                  </p>
                </div>
                <p className="mt-3 border-t border-border-light pt-3 text-xs text-muted">
                  {weddingConfig.gift.physicalAddress.note}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-border-light pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-crest text-[10px] tracking-[0.16em] text-crimson uppercase">
                Distrik Mitras · Sektor Tengah No. 104
              </p>

              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    "Alamat Pengiriman Kado",
                    `${weddingConfig.gift.physicalAddress.recipient} — ${weddingConfig.gift.physicalAddress.addressLine}`,
                    "physical-address"
                  )
                }
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-emerald bg-emerald px-5 py-2 text-xs font-semibold text-on-dark transition-colors hover:bg-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
              >
                {copiedKey === "physical-address" ? (
                  <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {copiedKey === "physical-address"
                    ? "Alamat Tersalin"
                    : "Salin Alamat Pengiriman"}
                </span>
              </button>
            </div>
          </m.article>
        </div>
      </div>
    </section>
  );
}
