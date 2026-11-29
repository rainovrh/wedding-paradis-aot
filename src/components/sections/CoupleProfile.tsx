"use client";

import { useState } from "react";
import Image from "next/image";
import { m, useReducedMotion } from "framer-motion";
import { AtSign, ArrowUpRight } from "lucide-react";
import { useGuest } from "@/components/providers/GuestContext";
import { ScarfDivider } from "@/components/svg/ScarfDivider";
import { WingsCrest } from "@/components/svg/WingsCrest";
import { weddingConfig } from "@/config/wedding";
import type { CoupleMember } from "@/types/wedding";

interface CoupleMemberCardProps {
  member: CoupleMember;
  prefersReducedMotion: boolean;
}

function CoupleMemberCard({
  member,
  prefersReducedMotion,
}: CoupleMemberCardProps) {
  const [imageError, setImageError] = useState(false);
  const roleBadge =
    member.role === "groom" ? "Mempelai Pria" : "Mempelai Wanita";

  return (
    <m.article
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.65,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="flex flex-col rounded-2xl border border-border-light bg-surface-card-light p-5 shadow-xs sm:p-7"
    >
      {/* 3:4 Editorial Portrait with Monogram Fallback */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-border-light bg-obsidian">
        {!imageError ? (
          <Image
            src={member.portraitSrc}
            alt={member.portraitAlt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(max-width: 768px) 92vw, 440px"
            onError={() => setImageError(true)}
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-obsidian p-6 text-center text-on-dark">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-brass/60 p-1.5">
              <div className="flex h-full w-full items-center justify-center rounded-full border border-brass/30">
                <span className="font-display text-5xl font-medium text-brass">
                  {member.monogram}
                </span>
              </div>
            </div>
            <WingsCrest size={36} className="text-brass/70" />
            <p className="font-crest text-[11px] tracking-[0.2em] text-on-dark/70 uppercase">
              Potret Arsip Paradis
            </p>
          </div>
        )}
      </div>

      {/* Member Identity & Lore Metadata */}
      <div className="mt-6 flex flex-1 flex-col justify-between text-center sm:text-left">
        <div>
          <p className="font-crest text-[11px] tracking-[0.18em] text-emerald uppercase">
            {roleBadge} · {member.loreTitle}
          </p>
          <h3 className="mt-2 font-display text-3xl font-medium tracking-tight text-on-light sm:text-4xl">
            {member.fullName}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {member.parentsLine}
          </p>
          <blockquote className="mt-4 border-l-2 border-crimson/70 pl-3.5 text-left font-display text-base italic leading-relaxed text-on-light/85">
            &ldquo;{member.quote}&rdquo;
          </blockquote>
        </div>

        <div className="mt-6 flex justify-center border-t border-border-light pt-4 sm:justify-start">
          <a
            href={member.socialUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Profil sosial media ${member.fullName} (${member.socialHandle})`}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald transition-colors hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            <AtSign className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{member.socialHandle.replace(/^@/, "")}</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>
    </m.article>
  );
}

/**
 * [M02] Editorial Bride & Groom Profile section rendered on Paradis Parchment
 * with 3:4 portraits, monogram fallback on load error, and ScarfDivider.
 */
export function CoupleProfile() {
  const { guestName } = useGuest();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="couple-profile-heading"
      className="bg-parchment px-4 py-16 text-on-light sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        {/* Personalized Editorial Greeting Header */}
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-crest text-xs tracking-[0.2em] text-emerald uppercase">
            Dengan Hormat Mengundang · {guestName}
          </p>
          <h2
            id="couple-profile-heading"
            className="mt-3 font-display text-4xl font-medium tracking-tight text-on-light sm:text-5xl"
          >
            Mempelai yang Berbahagia
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Setelah melewati musim dingin terpanjang di balik dinding, dua jiwa
            kini bersatu dalam ikrar damai untuk merayakan babak kehidupan yang
            baru bersama keluarga dan sahabat terkasih.
          </p>
          <ScarfDivider className="mt-8" />
        </m.div>

        {/* Two-Column Couple Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          <CoupleMemberCard
            member={weddingConfig.couple.groom}
            prefersReducedMotion={prefersReducedMotion}
          />
          <CoupleMemberCard
            member={weddingConfig.couple.bride}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      </div>
    </section>
  );
}
