"use client";

import { useState } from "react";
import { CalendarPlus, Compass, Download, MapPin } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { weddingConfig } from "@/config/wedding";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";

/**
 * [M05] Venue navigation (Google Maps & universal Waze link) and calendar
 * reminder actions (Google Calendar template URL & RFC 5545 `.ics` Blob).
 */
export function MapCalendarActions() {
  const { showToast } = useToast();
  const [fallbackDataUri, setFallbackDataUri] = useState<string | null>(null);

  const calendarEvent = {
    title: "Pernikahan Eren Yeager & Mikasa Ackerman",
    description:
      "Akad & Pemberkatan (08:00 WIB) dilanjutkan Resepsi (11:30 WIB) di Mitras Grand Pavilion & Royal Rose Atrium.",
    location: `${weddingConfig.venue.name}, ${weddingConfig.venue.address}`,
    startIso: weddingConfig.events.akad.startIso,
    endIso: weddingConfig.events.resepsi.endIso,
    uid: "eren-mikasa-20261219@paradis-wedding.local",
  };

  const googleCalendarUrl = buildGoogleCalendarUrl(calendarEvent);

  const handleDownloadIcs = () => {
    const result = downloadIcsFile(calendarEvent, "eren-mikasa-wedding.ics");

    if (result.method === "failed") {
      setFallbackDataUri(result.dataUri);
      showToast({
        title: "Unduhan .ics Diblokir Browser",
        description:
          "Gunakan tombol Google Calendar atau buka halaman ini di Safari/Chrome untuk mengunduh file .ics.",
        tone: "warning",
        durationMs: 5500,
      });
      return;
    }

    if (result.isInAppBrowser) {
      setFallbackDataUri(result.dataUri);
      showToast({
        title: "Pengingat .ics Disiapkan",
        description:
          "Jika browser WhatsApp/Instagram menahan file .ics, pilih Google Calendar atau buka di Safari/Chrome.",
        tone: "info",
        durationMs: 5500,
      });
      return;
    }

    showToast({
      title: "File Kalender (.ics) Diunduh",
      description:
        "Buka eren-mikasa-wedding.ics untuk menyimpan jadwal Akad & Resepsi (WIB) ke Apple atau Outlook Calendar.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={weddingConfig.venue.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brass/50 bg-brass/10 px-4 py-2.5 text-xs font-medium text-brass transition-colors hover:border-brass-hover hover:bg-brass/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          <span>Google Maps</span>
        </a>

        <a
          href={weddingConfig.venue.wazeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-dark bg-obsidian/70 px-4 py-2.5 text-xs font-medium text-on-dark transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          <Compass className="h-4 w-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden="true" />
          <span>Navigasi Waze</span>
        </a>

        <a
          href={googleCalendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-dark bg-obsidian/70 px-4 py-2.5 text-xs font-medium text-on-dark transition-colors hover:border-brass hover:text-brass focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          <CalendarPlus className="h-4 w-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden="true" />
          <span>Google Calendar</span>
        </a>

        <button
          type="button"
          onClick={handleDownloadIcs}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brass bg-brass px-4 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:border-brass-hover hover:bg-brass-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
        >
          <Download className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Apple / Outlook (.ics)</span>
        </button>
      </div>

      {fallbackDataUri && (
        <p className="text-center font-mono text-[11px] text-on-dark/75 sm:text-left">
          Tidak terunduh otomatis?{" "}
          <a
            href={fallbackDataUri}
            download="eren-mikasa-wedding.ics"
            className="underline decoration-brass/60 underline-offset-4 hover:text-brass"
          >
            Buka tautan alternatif .ics
          </a>
        </p>
      )}
    </div>
  );
}
