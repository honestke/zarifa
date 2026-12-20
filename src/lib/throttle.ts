import "server-only";
import { headers } from "next/headers";
import { clientIp, LIMITS, RateLimiter, waitMessage } from "./rate-limit";

const g = globalThis as unknown as { __zarifaLimiter?: RateLimiter };
const limiter = (g.__zarifaLimiter ??= new RateLimiter());

/** Returns a user-facing error when this address has made too many attempts. */
export async function throttle(action: keyof typeof LIMITS, extra = ""): Promise<string | null> {
  const ip = clientIp(await headers());
  const wait = limiter.take(`${action}:${ip}${extra ? `:${extra}` : ""}`, LIMITS[action]);
  return wait ? waitMessage(wait) : null;
}
