/**
 * Best-effort sliding-window limiter.
 *
 * Edge Functions run on many isolates, so this only protects against bursts
 * that hit the same instance. It is intentionally cheap; the database remains
 * the source of truth and the anon key cannot write to the tables directly.
 */

const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);

  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }

  hits.push(now);
  buckets.set(key, hits);

  // Opportunistic cleanup so long-lived isolates do not grow forever.
  if (buckets.size > 2_000) {
    for (const [bucketKey, timestamps] of buckets) {
      if (!timestamps.some((timestamp) => now - timestamp < windowMs)) buckets.delete(bucketKey);
    }
  }

  return true;
}
