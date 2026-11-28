import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { Suspense } from "react";
import Link from "next/link";
import { GuestProvider } from "@/components/providers/GuestContext";
import { GuestContextDebugCard } from "@/components/ui/GuestContextDebugCard";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";
import { sanitizeGuestName } from "@/lib/sanitize";

interface DesignTokenRow {
  token: string;
  tailwindClass: string;
  hex: string;
  role: string;
}

const DESIGN_TOKENS: DesignTokenRow[] = [
  {
    token: "--bg-obsidian",
    tailwindClass: "bg-obsidian",
    hex: "#0F1210",
    role: "Kanvas gelap utama (Cover, Countdown, Footer)",
  },
  {
    token: "--bg-parchment",
    tailwindClass: "bg-parchment",
    hex: "#F5F0E8",
    role: "Kanvas terang editorial (Profile, Story, RSVP, Wishes)",
  },
  {
    token: "--surface-card-dark",
    tailwindClass: "bg-surface-card-dark",
    hex: "#181D1A",
    role: "Kartu mode gelap",
  },
  {
    token: "--surface-card-light",
    tailwindClass: "bg-surface-card-light",
    hex: "#FFFDF9",
    role: "Kartu mode parchment",
  },
  {
    token: "--accent-emerald",
    tailwindClass: "bg-emerald",
    hex: "#1F3A2E",
    role: "Survey Corps Emerald — CTA primer & badge hadir",
  },
  {
    token: "--accent-brass",
    tailwindClass: "bg-brass",
    hex: "#C5A059",
    role: "Wings Champagne Brass — garis & segel",
  },
  {
    token: "--accent-brass-hover",
    tailwindClass: "bg-brass-hover",
    hex: "#D6B472",
    role: "State hover/focus aksen emas",
  },
  {
    token: "--accent-crimson",
    tailwindClass: "bg-crimson",
    hex: "#7A2323",
    role: "Mikasa Scarf Burgundy — aksen live & divider",
  },
  {
    token: "--text-on-dark",
    tailwindClass: "bg-on-dark",
    hex: "#F4EFE6",
    role: "Teks utama di atas obsidian",
  },
  {
    token: "--text-on-light",
    tailwindClass: "bg-on-light",
    hex: "#1C1F1D",
    role: "Teks utama di atas parchment",
  },
  {
    token: "--text-muted",
    tailwindClass: "bg-muted",
    hex: "#6E6A61",
    role: "Label sekunder, caption, metadata",
  },
];

interface AssetCheckRow {
  moduleId: string;
  label: string;
  assetPath: string;
  exists: boolean;
  sizeKb: number | null;
}

function inspectPublicAsset(
  moduleId: string,
  label: string,
  assetPath: string
): AssetCheckRow {
  const relative = assetPath.replace(/^\/+/, "");
  const fullPath = path.join(process.cwd(), "public", relative);
  const exists = existsSync(fullPath);
  const sizeKb = exists
    ? Math.round((statSync(fullPath).size / 1024) * 10) / 10
    : null;

  return { moduleId, label, assetPath, exists, sizeKb };
}

function collectConfiguredAssets(): AssetCheckRow[] {
  const baseAssets: Array<[string, string, string]> = [
    ["SEO / OG", "Open Graph WhatsApp Cover", weddingConfig.ogCoverSrc],
    ["M01", "Cover Hero Backdrop", weddingConfig.coverHeroSrc],
    ["M02", "Eren Yeager Portrait", weddingConfig.couple.groom.portraitSrc],
    ["M02", "Mikasa Ackerman Portrait", weddingConfig.couple.bride.portraitSrc],
    ["M03", "Background Audio Track", weddingConfig.audio.src],
    ["M07", "Pre-wedding Video MP4", weddingConfig.preweddingVideo.mp4Src],
    ["M07", "Pre-wedding Video Poster", weddingConfig.preweddingVideo.posterSrc],
    ["M10", "QRIS Digital Gift Image", weddingConfig.gift.qris.imageSrc],
  ];

  const galleryAssets: Array<[string, string, string]> =
    weddingConfig.gallery.map((item, idx) => [
      "M07 / M02",
      `Gallery #${idx + 1} (${item.loreDate})`,
      item.src,
    ]);

  return [...baseAssets, ...galleryAssets].map(([mod, lbl, src]) =>
    inspectPublicAsset(mod, lbl, src)
  );
}

async function VerificationContent({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const resolvedParams = await searchParams;
  const rawTo = resolvedParams.to;
  const rawDisplay = Array.isArray(rawTo) ? rawTo[0] : rawTo;
  const sanitizedGuest = sanitizeGuestName(rawTo);
  const assetChecks = collectConfiguredAssets();
  const readyCount = assetChecks.filter((item) => item.exists).length;

  return (
    <GuestProvider initialGuestName={sanitizedGuest}>
      <main className="min-h-dvh-safe w-full">
        {/* Obsidian Header Section */}
        <section className="border-b border-border-dark bg-obsidian px-4 py-12 text-on-dark sm:px-8">
          <div className="mx-auto max-w-5xl space-y-8">
            <div className="flex flex-col items-center text-center">
              <WingsCrest size={72} decorative={false} />
              <p className="mt-4 font-crest text-xs tracking-[0.22em] text-brass uppercase">
                Sprint 1 Verification Board · Paradis Editorial Elegance
              </p>
              <h1 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">
                {weddingConfig.coupleHeadline}
              </h1>
              <p className="mt-2 font-display text-lg italic text-on-dark/80">
                {weddingConfig.weddingDateLabel} · {weddingConfig.venue.districtLabel}
              </p>
              <ScarfDivider className="mt-6 max-w-md" />
            </div>

            {/* Guest Sanitization & Context Verifier */}
            <div className="space-y-4">
              <GuestContextDebugCard />

              <div className="rounded-xl border border-border-dark bg-surface-card-dark/70 p-4 text-xs">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="font-mono text-on-dark/80">
                    Raw <code>?to=</code>:{" "}
                    <span className="text-brass">
                      {rawDisplay ? JSON.stringify(rawDisplay) : "(kosong)"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href="/?to=Levi+Ackerman"
                      className="rounded border border-border-dark px-2.5 py-1 text-on-dark/90 hover:border-brass hover:text-brass"
                    >
                      ?to=Levi+Ackerman
                    </Link>
                    <Link
                      href="/?to=%3Cscript%3Ealert(1)%3C%2Fscript%3E"
                      className="rounded border border-border-dark px-2.5 py-1 text-on-dark/90 hover:border-brass hover:text-brass"
                    >
                      Test XSS Query
                    </Link>
                    <Link
                      href="/?to=Hange%20Zo%C3%AB%20-%20Komandan%20Pasukan%20Pengintai%20Ke-14%20Di%20Balik%20Dinding%20Rose"
                      className="rounded border border-border-dark px-2.5 py-1 text-on-dark/90 hover:border-brass hover:text-brass"
                    >
                      Test &gt;60 Chars
                    </Link>
                    <Link
                      href="/"
                      className="rounded border border-border-dark px-2.5 py-1 text-on-dark/90 hover:border-brass hover:text-brass"
                    >
                      Reset Default
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Parchment Editorial Section: Tokens, Typography, SVGs & Asset Manifest */}
        <section className="bg-parchment px-4 py-12 text-on-light sm:px-8">
          <div className="mx-auto max-w-5xl space-y-12">
            {/* 1. Color Design Tokens */}
            <div className="space-y-4">
              <div>
                <p className="font-crest text-xs tracking-[0.18em] text-emerald uppercase">
                  01 · Design Tokens
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium">
                  Palet Warna Paradis Editorial (11 Tokens)
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DESIGN_TOKENS.map((item) => (
                  <div
                    key={item.token}
                    className="flex items-start gap-3.5 rounded-xl border border-border-light bg-surface-card-light p-3.5"
                  >
                    <span
                      className="mt-0.5 h-10 w-10 shrink-0 rounded-lg border border-on-light/15 shadow-xs"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-mono text-xs font-medium text-on-light">
                        {item.token}
                      </p>
                      <p className="font-mono text-[11px] text-muted">
                        {item.hex} · {item.tailwindClass}
                      </p>
                      <p className="text-xs leading-snug text-muted">
                        {item.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <ScarfDivider />

            {/* 2. Typography Hierarchy & Editorial SVGs */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-5 rounded-xl border border-border-light bg-surface-card-light p-6 lg:col-span-2">
                <p className="font-crest text-xs tracking-[0.18em] text-emerald uppercase">
                  02 · Hierarki Tipografi (next/font/google)
                </p>
                <div className="space-y-4 border-t border-border-light pt-4">
                  <div>
                    <span className="font-mono text-[11px] text-muted">
                      --font-display (Cormorant Garamond 400/500/600 + Italic)
                    </span>
                    <p className="font-display text-3xl font-medium sm:text-4xl">
                      Eren Yeager &amp;{" "}
                      <span className="italic">Mikasa Ackerman</span>
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-muted">
                      --font-crest (Cinzel 500/600)
                    </span>
                    <p className="font-crest text-base tracking-[0.16em] text-emerald uppercase">
                      Chapter I · Year 845 · Shiganshina
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-muted">
                      --font-sans (Plus Jakarta Sans 400/500/600)
                    </span>
                    <p className="font-sans text-[15px] leading-relaxed text-on-light">
                      Dengan memohon rahmat dan kedamaian, kami mengundang Anda
                      untuk menghadiri ikrar suci di Distrik Mitras.
                    </p>
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-muted">
                      --font-mono (JetBrains Mono · tabular-nums)
                    </span>
                    <p className="font-mono text-sm tabular-nums text-on-light">
                      2026-12-19T08:00:00+07:00 · 1040 0845 0857 1 · 19:08:00
                    </p>
                  </div>
                </div>
              </div>

              {/* SVG Components Showcase */}
              <div className="flex flex-col justify-between rounded-xl border border-border-light bg-surface-card-light p-6">
                <div>
                  <p className="font-crest text-xs tracking-[0.18em] text-emerald uppercase">
                    03 · Editorial SVGs
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    WingsCrest (stroke 1.25) &amp; ScarfDivider (#7A2323)
                  </p>
                </div>

                <div className="my-6 flex flex-col items-center gap-5 rounded-lg bg-obsidian p-6 text-on-dark">
                  <WingsCrest size={76} className="text-brass" />
                  <ScarfDivider />
                </div>

                <div className="flex flex-col items-center gap-3 rounded-lg border border-border-light bg-parchment/70 p-4 text-emerald">
                  <WingsCrest size={48} className="text-emerald" />
                  <ScarfDivider />
                </div>
              </div>
            </div>

            <ScarfDivider />

            {/* 3. Asset Path Existence Manifest */}
            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="font-crest text-xs tracking-[0.18em] text-emerald uppercase">
                    04 · Status Aset wedding.ts ({readyCount}/
                    {assetChecks.length} Tersedia)
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-medium">
                    Pemetaan Path Riil Folder public/
                  </h2>
                </div>
                <p className="font-mono text-xs text-muted">
                  Love Story 845–857 memakai ulang 5 foto dari public/images/gallery/
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border-light bg-surface-card-light">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-light bg-parchment/70 font-crest tracking-wider text-on-light uppercase">
                      <th className="px-4 py-3">Modul</th>
                      <th className="px-4 py-3">Deskripsi Aset</th>
                      <th className="px-4 py-3">Path Terdaftar</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light">
                    {assetChecks.map((asset) => (
                      <tr key={`${asset.moduleId}-${asset.assetPath}`}>
                        <td className="px-4 py-2.5 font-mono font-medium text-emerald">
                          {asset.moduleId}
                        </td>
                        <td className="px-4 py-2.5 text-on-light">
                          {asset.label}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-muted">
                          {asset.assetPath}
                        </td>
                        <td className="px-4 py-2.5">
                          {asset.exists ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald">
                              READY ({asset.sizeKb} KB)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-crimson">
                              MISSING ON DISK
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>
    </GuestProvider>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh-safe flex items-center justify-center bg-obsidian text-brass">
          <p className="font-crest text-xs tracking-[0.2em] uppercase">
            Memuat Arsip Paradis...
          </p>
        </div>
      }
    >
      <VerificationContent searchParams={searchParams} />
    </Suspense>
  );
}
