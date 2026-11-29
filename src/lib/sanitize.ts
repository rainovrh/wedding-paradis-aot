export const DEFAULT_GUEST_NAME = "Tamu Undangan Terhormat";

const MAX_GUEST_NAME_LENGTH = 60;

/**
 * Safely decodes, strips HTML/script tags and control characters, and bounds
 * a guest name supplied via the `?to=` URL query parameter.
 */
export function sanitizeGuestName(
  raw?: string | string[] | null
): string {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate || typeof candidate !== "string") {
    return DEFAULT_GUEST_NAME;
  }

  let decoded = candidate;
  try {
    decoded = decodeURIComponent(candidate.replace(/\+/g, " "));
  } catch {
    decoded = candidate;
  }

  const plain = stripHtmlAndControlChars(decoded);
  if (!plain) {
    return DEFAULT_GUEST_NAME;
  }

  if (plain.length > MAX_GUEST_NAME_LENGTH) {
    return plain.slice(0, MAX_GUEST_NAME_LENGTH).trimEnd();
  }

  return plain;
}

/**
 * Sanitizes user-submitted text (guest names, RSVP notes, guestbook wishes)
 * before persistence by stripping `<script>`/`<style>` blocks, HTML tags,
 * angle brackets, and non-printable control characters.
 */
export function sanitizePlainText(input: string, maxLength = 500): string {
  return stripHtmlAndControlChars(input, maxLength);
}

/**
 * Strips script/style blocks, HTML tags, angle brackets, and non-printable
 * control characters while normalizing whitespace for plain-text rendering.
 */
export function stripHtmlAndControlChars(
  input: string,
  maxLength?: number
): string {
  const withoutBlocks = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ");

  const withoutTags = withoutBlocks
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (typeof maxLength === "number" && withoutTags.length > maxLength) {
    return withoutTags.slice(0, maxLength).trimEnd();
  }

  return withoutTags;
}
