import { getDatabase } from "@/lib/mongodb";
import {
  evaluateDistributedRateLimit,
  type RateLimitOutagePolicy,
  type RateLimitResult,
} from "@/lib/security/rate-limit";

const indexState = { ready: false };

/**
 * Distributed MongoDB-backed fixed-window rate limiter for multi-instance deployments.
 * Defaults to `fail-closed` outage policy for critical endpoints (auth, checkout, uploads).
 */
export async function checkDistributedRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000,
  options?: { outagePolicy?: RateLimitOutagePolicy }
): Promise<RateLimitResult> {
  return evaluateDistributedRateLimit(
    () => getDatabase(),
    key,
    limit,
    windowMs,
    options?.outagePolicy ?? "fail-closed",
    indexState
  );
}
