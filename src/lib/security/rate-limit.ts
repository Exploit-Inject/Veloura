export type RateLimitOutagePolicy = "fail-closed" | "fallback-memory";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  mode: "distributed" | "in-memory" | "in-memory-fallback" | "fail-closed";
}

export interface RateLimitCollectionLike {
  createIndex(
    indexSpec: Record<string, 1 | -1>,
    options?: Record<string, unknown>
  ): Promise<unknown>;
  findOneAndUpdate(
    filter: Record<string, unknown>,
    update: Record<string, unknown>,
    options?: Record<string, unknown>
  ): Promise<{ count?: number } | null>;
}

export interface RateLimitDbLike {
  collection(name: string): RateLimitCollectionLike;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
const MAX_IN_MEMORY_ENTRIES = 5000;

function pruneExpired(now: number) {
  if (store.size <= MAX_IN_MEMORY_ENTRIES) return;
  for (const [k, v] of store.entries()) {
    if (v.resetAt <= now) {
      store.delete(k);
    }
  }
  if (store.size > MAX_IN_MEMORY_ENTRIES) {
    const excess = store.size - MAX_IN_MEMORY_ENTRIES;
    let removed = 0;
    for (const k of store.keys()) {
      store.delete(k);
      removed++;
      if (removed >= excess) break;
    }
  }
}

/**
 * Bounded sliding-window in-memory rate limiter (single-instance only).
 */
export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0, mode: "in-memory" };
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
      mode: "in-memory",
    };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0, mode: "in-memory" };
}

/**
 * Evaluates distributed rate limiting against a MongoDB-compatible store
 * with explicit outage policy (`fail-closed` vs `fallback-memory`).
 */
export async function evaluateDistributedRateLimit(
  getDb: () => Promise<RateLimitDbLike>,
  key: string,
  limit = 20,
  windowMs = 60_000,
  outagePolicy: RateLimitOutagePolicy = "fail-closed",
  indexReadyRef?: { ready: boolean }
): Promise<RateLimitResult> {
  try {
    const db = await getDb();
    const col = db.collection("rate_limits");

    if (!indexReadyRef?.ready) {
      await col
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        .catch(() => {});
      if (indexReadyRef) indexReadyRef.ready = true;
    }

    const now = Date.now();
    const windowBucket = Math.floor(now / windowMs);
    const bucketEnd = (windowBucket + 1) * windowMs;
    const docId = `${key}:${windowBucket}`;

    let doc: { count?: number } | null = null;
    try {
      doc = await col.findOneAndUpdate(
        { _id: docId },
        {
          $inc: { count: 1 },
          $setOnInsert: { expiresAt: new Date(bucketEnd + 5_000) },
        },
        { upsert: true, returnDocument: "after" }
      );
    } catch (err) {
      const isDupKey =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: number }).code === 11000;
      if (!isDupKey) throw err;
      doc = await col.findOneAndUpdate(
        { _id: docId },
        { $inc: { count: 1 } },
        { returnDocument: "after" }
      );
    }

    const count = doc?.count ?? 1;
    if (count > limit) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((bucketEnd - now) / 1000)),
        mode: "distributed",
      };
    }

    return { allowed: true, retryAfterSeconds: 0, mode: "distributed" };
  } catch {
    if (outagePolicy === "fail-closed") {
      return {
        allowed: false,
        retryAfterSeconds: 30,
        mode: "fail-closed",
      };
    }
    const fallback = checkRateLimit(key, limit, windowMs);
    return {
      ...fallback,
      mode: "in-memory-fallback",
    };
  }
}

/**
 * Extracts client IP safely.
 * Only trusts edge-provider headers when running under the corresponding trusted provider,
 * and only trusts `x-forwarded-for` / `x-real-ip` when `TRUST_PROXY=true`.
 */
export function getClientIp(request: Request): string {
  if (
    process.env.VERCEL === "1" ||
    process.env.TRUST_PROXY_PROVIDER === "vercel"
  ) {
    const vercelIp = request.headers.get("x-vercel-forwarded-for")?.trim();
    if (vercelIp) {
      return vercelIp.split(",")[0]?.trim() || "unknown";
    }
  }

  if (process.env.TRUST_PROXY_PROVIDER === "cloudflare") {
    const cfIp = request.headers.get("cf-connecting-ip")?.trim();
    if (cfIp) {
      return cfIp;
    }
  }

  if (process.env.TRUST_PROXY === "true") {
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp) return realIp;

    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
      const hops = forwarded
        .split(",")
        .map((h) => h.trim())
        .filter(Boolean);
      if (hops.length > 0) {
        return hops[hops.length - 1];
      }
    }
  }

  return "direct-client";
}
