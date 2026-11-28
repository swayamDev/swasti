type Bucket = { count: number; resetAt: number };

/**
 * Small fixed-window, in-memory rate limiter.
 * Good enough to stop casual spam on a portfolio. On serverless hosts each
 * instance has its own memory, so limits are per instance — use a shared
 * store (e.g. Upstash Redis) if you need a strict global limit.
 */
export const createRateLimiter = ({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}) => {
  const buckets = new Map<string, Bucket>();

  return {
    /** Records a hit for `key`; returns false once the limit is exceeded. */
    check(key: string, now = Date.now()) {
      const bucket = buckets.get(key);
      if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        // Opportunistic cleanup so the map can't grow forever.
        if (buckets.size > 1000) {
          for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
        }
        return true;
      }
      bucket.count += 1;
      return bucket.count <= limit;
    },
    reset() {
      buckets.clear();
    },
  };
};
