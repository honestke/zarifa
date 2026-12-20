/**
 * Fixed-window rate limiter kept in memory. It slows down password guessing and
 * form spam from one address; on a multi-instance host each instance counts
 * separately, so Supabase's own auth limits and the hosting firewall still apply.
 */
export type Limit = { max: number; windowMs: number };

export const LIMITS = {
  login: { max: 10, windowMs: 15 * 60_000 },
  register: { max: 5, windowMs: 60 * 60_000 },
  enquiry: { max: 10, windowMs: 60 * 60_000 },
  contact: { max: 5, windowMs: 60 * 60_000 },
  report: { max: 10, windowMs: 60 * 60_000 },
  subscribe: { max: 5, windowMs: 60 * 60_000 },
} satisfies Record<string, Limit>;

const MAX_KEYS = 50_000;

export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  constructor(private now: () => number = Date.now) {}

  /** Records one attempt; returns the seconds to wait if the limit is exceeded, else 0. */
  take(key: string, limit: Limit): number {
    const t = this.now();
    const cur = this.hits.get(key);
    if (!cur || cur.resetAt <= t) {
      if (this.hits.size >= MAX_KEYS) this.sweep(t);
      this.hits.set(key, { count: 1, resetAt: t + limit.windowMs });
      return 0;
    }
    cur.count++;
    return cur.count > limit.max ? Math.ceil((cur.resetAt - t) / 1000) : 0;
  }

  reset(key: string) {
    this.hits.delete(key);
  }

  get size() {
    return this.hits.size;
  }

  private sweep(t: number) {
    for (const [k, v] of this.hits) if (v.resetAt <= t) this.hits.delete(k);
    // Still full (a flood of distinct addresses): drop the oldest entries.
    for (const k of this.hits.keys()) {
      if (this.hits.size < MAX_KEYS * 0.9) break;
      this.hits.delete(k);
    }
  }
}

/** The client address as seen by the first trusted proxy (Vercel, nginx). */
export function clientIp(h: Headers): string {
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || "unknown";
}

export function waitMessage(seconds: number) {
  const mins = Math.ceil(seconds / 60);
  return `Too many attempts. Please try again in ${mins} minute${mins === 1 ? "" : "s"}.`;
}
