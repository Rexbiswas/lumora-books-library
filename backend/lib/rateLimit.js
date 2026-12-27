import { RateLimitError } from "@backend/lib/errors";

const buckets = globalThis.__lumoraRateLimits || new Map();
globalThis.__lumoraRateLimits = buckets;

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export function enforceRateLimit(
  request,
  { namespace = "default", limit = 15, windowMs = 60_000 } = {}
) {
  const ip = getClientIp(request);
  const key = `${namespace}:${ip}`;
  const now = Date.now();

  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  entry.count += 1;
  if (entry.count > limit) {
    throw new RateLimitError();
  }
}
