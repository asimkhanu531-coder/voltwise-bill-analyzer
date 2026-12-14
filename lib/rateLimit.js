const store = new Map();

/**
 * In-memory sliding-window rate limiter keyed by IP or identifier.
 * Automatically purges expired buckets to prevent unbounded growth.
 */
export function checkRateLimit(
  key,
  { limit = 10, windowMs = 15 * 60 * 1000 } = {}
) {
  const now = Date.now();

  // Opportunistic cleanup of expired keys
  for (const [k, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(k);
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetAt,
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existing.resetAt,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

/**
 * Extract client IP from request headers with safe fallback.
 */
export function getClientIp(req) {
  const forwarded = req.headers?.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers?.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "unknown";
}
