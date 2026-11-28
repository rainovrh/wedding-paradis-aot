export interface CalendarEventInput {
  title: string;
  description: string;
  location: string;
  startIso: string;
  endIso: string;
  uid?: string;
}

export interface IcsDownloadResult {
  method: "blob" | "data_uri" | "failed";
  isInAppBrowser: boolean;
  dataUri: string;
}

const IN_APP_BROWSER_REGEX = /FBAN|FBAV|Instagram|Line|MicroMessenger|WhatsApp/i;

/**
 * Converts an ISO-8601 timestamp (e.g., `+07:00`) into RFC 5545 UTC stamp
 * format `YYYYMMDDTHHMMSSZ`.
 */
export function toCalendarUtcStamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid ISO date string for calendar event: ${isoString}`);
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const seconds = String(date.getUTCSeconds()).padStart(2, "0");

  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

/**
 * Builds a Google Calendar template URL anchored to UTC timestamps derived from
 * the configured `+07:00` WIB event schedule.
 */
export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const url = new URL("https://calendar.google.com/calendar/render");
  const dates = `${toCalendarUtcStamp(event.startIso)}/${toCalendarUtcStamp(event.endIso)}`;

  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("text", event.title);
  url.searchParams.set("dates", dates);
  url.searchParams.set("details", event.description);
  url.searchParams.set("location", event.location);
  url.searchParams.set("ctz", "Asia/Jakarta");

  return url.toString();
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Folds long RFC 5545 content lines cleanly at <= 72 characters per line using
 * CRLF + single-space continuation.
 */
function foldIcsLine(line: string): string {
  const maxSegment = 72;
  if (line.length <= maxSegment) {
    return line;
  }

  const chunks: string[] = [];
  let cursor = 0;
  chunks.push(line.slice(0, maxSegment));
  cursor = maxSegment;

  while (cursor < line.length) {
    chunks.push(` ${line.slice(cursor, cursor + maxSegment - 1)}`);
    cursor += maxSegment - 1;
  }

  return chunks.join("\r\n");
}

/**
 * Generates an RFC 5545 compliant `.ics` calendar payload using CRLF line
 * endings and UTC timestamps.
 */
export function generateIcsContent(event: CalendarEventInput): string {
  const dtStart = toCalendarUtcStamp(event.startIso);
  const dtEnd = toCalendarUtcStamp(event.endIso);
  const dtStamp = toCalendarUtcStamp(new Date().toISOString());
  const uid = event.uid ?? "eren-mikasa-20261219@paradis-wedding.local";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Paradis Editorial//Eren Mikasa Wedding//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(uid)}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText(event.description)}`,
    `LOCATION:${escapeIcsText(event.location)}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

/**
 * Triggers client-side `.ics` download via Blob URL with a `data:text/calendar`
 * fallback and In-App Browser detection for mobile guidance toasts.
 */
export function downloadIcsFile(
  event: CalendarEventInput,
  filename = "eren-mikasa-wedding.ics"
): IcsDownloadResult {
  const icsContent = generateIcsContent(event);
  const dataUri = `data:text/calendar;charset=utf8,${encodeURIComponent(icsContent)}`;

  if (typeof window === "undefined" || typeof document === "undefined") {
    return { method: "failed", isInAppBrowser: false, dataUri };
  }

  const isInAppBrowser = IN_APP_BROWSER_REGEX.test(navigator.userAgent);

  try {
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.setAttribute("download", filename);
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1500);

    return {
      method: "blob",
      isInAppBrowser,
      dataUri,
    };
  } catch {
    try {
      const fallbackLink = document.createElement("a");
      fallbackLink.href = dataUri;
      fallbackLink.setAttribute("download", filename);
      fallbackLink.style.display = "none";
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);

      return {
        method: "data_uri",
        isInAppBrowser,
        dataUri,
      };
    } catch {
      return {
        method: "failed",
        isInAppBrowser,
        dataUri,
      };
    }
  }
}
