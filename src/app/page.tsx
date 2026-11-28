import { Suspense } from "react";
import { WeddingPageShell } from "@/components/sections/WeddingPageShell";
import { sanitizeGuestName } from "@/lib/sanitize";

async function InvitationEntry({
  searchParams,
}: Pick<PageProps<"/">, "searchParams">) {
  const resolvedParams = await searchParams;
  const sanitizedGuest = sanitizeGuestName(resolvedParams.to);

  return <WeddingPageShell sanitizedGuestName={sanitizedGuest} />;
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh-safe flex items-center justify-center bg-obsidian text-brass">
          <p className="font-crest text-xs tracking-[0.2em] uppercase">
            Menyiapkan Segel Undangan Paradis...
          </p>
        </div>
      }
    >
      <InvitationEntry searchParams={searchParams} />
    </Suspense>
  );
}
