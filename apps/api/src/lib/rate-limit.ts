/**
 * A small fixed-window limiter per key (the client's IP): enough to stop one browser from
 * flooding the reports table, without a dependency. Time comes from the caller, so tests can
 * use a fake clock.
 */
export class RateLimiter {
  private readonly hits = new Map<string, { windowStart: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Counts one hit; false when the key is over the limit in the current window. */
  allow(key: string, now: number): boolean {
    const entry = this.hits.get(key);
    if (!entry || now - entry.windowStart >= this.windowMs) {
      this.hits.set(key, { windowStart: now, count: 1 });
      this.prune(now);
      return true;
    }
    entry.count++;
    return entry.count <= this.limit;
  }

  /** Old windows are dropped so the map doesn't grow with every visitor. */
  private prune(now: number): void {
    if (this.hits.size < 1000) return;
    for (const [key, entry] of this.hits) {
      if (now - entry.windowStart >= this.windowMs) this.hits.delete(key);
    }
  }
}
