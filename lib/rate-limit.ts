type Bucket = { count: number; resetAt: number };

export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterSeconds: number };

/**
 * Fixed-window counter with bounded memory: expired buckets are dropped as soon as the store is full,
 * and if that frees nothing the oldest bucket goes. State lives in this process only, so every server
 * instance counts on its own (see README.md, Production).
 */
export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly options: {
      max: number;
      windowMs: number;
      maxKeys: number;
    },
  ) {}

  get size() {
    return this.buckets.size;
  }

  hit(key: string, now = Date.now()): RateLimitResult {
    const { max, windowMs, maxKeys } = this.options;
    let bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      // Delete first: re-inserting moves the key to the end, so Map order stays oldest-window first.
      this.buckets.delete(key);
      if (this.buckets.size >= maxKeys) this.makeRoom(now);
      bucket = { count: 0, resetAt: now + windowMs };
      this.buckets.set(key, bucket);
    }
    bucket.count++;
    if (bucket.count <= max) return { allowed: true };
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  private makeRoom(now: number) {
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt > now) break; // everything after this one expires even later
      this.buckets.delete(key);
    }
    if (this.buckets.size < this.options.maxKeys) return;
    const oldest = this.buckets.keys().next();
    if (!oldest.done) this.buckets.delete(oldest.value);
  }
}
