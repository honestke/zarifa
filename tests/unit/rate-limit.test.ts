import { describe, expect, it } from "vitest";
import { clientIp, RateLimiter, waitMessage } from "@/lib/rate-limit";

describe("RateLimiter", () => {
  it("allows up to the limit, then asks the caller to wait until the window ends", () => {
    let t = 0;
    const rl = new RateLimiter(() => t);
    const limit = { max: 3, windowMs: 60_000 };
    expect([1, 2, 3].map(() => rl.take("login:1.2.3.4", limit))).toEqual([0, 0, 0]);
    expect(rl.take("login:1.2.3.4", limit)).toBe(60);
    t = 30_000;
    expect(rl.take("login:1.2.3.4", limit)).toBe(30);
    expect(rl.take("login:5.6.7.8", limit)).toBe(0);
    t = 60_000;
    expect(rl.take("login:1.2.3.4", limit)).toBe(0);
  });

  it("stays bounded when flooded with distinct addresses", () => {
    const rl = new RateLimiter(() => 0);
    for (let i = 0; i < 60_000; i++) rl.take(`k${i}`, { max: 1, windowMs: 1000 });
    expect(rl.size).toBeLessThanOrEqual(50_000);
  });

  it("reset forgets a key", () => {
    const rl = new RateLimiter(() => 0);
    const limit = { max: 1, windowMs: 1000 };
    rl.take("a", limit);
    expect(rl.take("a", limit)).toBeGreaterThan(0);
    rl.reset("a");
    expect(rl.take("a", limit)).toBe(0);
  });
});

describe("clientIp and messages", () => {
  it("takes the first forwarded address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "41.90.1.2, 10.0.0.1" }))).toBe("41.90.1.2");
    expect(clientIp(new Headers({ "x-real-ip": "41.90.1.3" }))).toBe("41.90.1.3");
    expect(clientIp(new Headers())).toBe("unknown");
  });
  it("says how long to wait", () => {
    expect(waitMessage(30)).toMatch(/1 minute\./);
    expect(waitMessage(600)).toMatch(/10 minutes/);
  });
});
