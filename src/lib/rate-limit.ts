import { createHash } from "node:crypto";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

const DEFAULT_MAX_REQUESTS = 5;
const DEFAULT_WINDOW_MS = 60_000;
const MAX_TRACKED_KEYS = 2000;

const requestWindowStore = new Map<string, number[]>();

/**
 * Extracts the client IP from standard proxy headers and computes a salted
 * SHA-256 hex digest so raw IP addresses are never stored or logged.
 */
export function hashClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const candidateIp =
    forwardedFor?.split(",")[0]?.trim() || realIp?.trim() || "127.0.0.1";
  const salt = process.env.IP_HASH_SALT || "paradis-wedding-default-salt";

  return createHash("sha256")
    .update(`${salt}:${candidateIp}`)
    .digest("hex");
}

/**
 * Sliding-window in-memory rate limiter enforcing a default cap of
 * 5 requests per 60 seconds per hashed IP key.
 */
export function checkRateLimit(
  key: string,
  maxRequests = DEFAULT_MAX_REQUESTS,
  windowMs = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (requestWindowStore.size > MAX_TRACKED_KEYS) {
    for (const [storedKey, timestamps] of requestWindowStore.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        requestWindowStore.delete(storedKey);
      } else {
        requestWindowStore.set(storedKey, fresh);
      }
    }
  }

  const recentTimestamps = (requestWindowStore.get(key) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recentTimestamps.length >= maxRequests) {
    const oldestInWindow = recentTimestamps[0] ?? now;
    const retryAfterMs = Math.max(1000, windowMs - (now - oldestInWindow));
    requestWindowStore.set(key, recentTimestamps);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      remaining: 0,
    };
  }

  recentTimestamps.push(now);
  requestWindowStore.set(key, recentTimestamps);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, maxRequests - recentTimestamps.length),
  };
}
