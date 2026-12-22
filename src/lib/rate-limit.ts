const hits = new Map<string, number[]>();

/** Small per-process limiter. Swap for a shared store if the site runs on several servers. */
export function limited(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return recent.length > limit;
}

export const visitor = (headers: Headers) => headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

export const tooMany = (request: Request, scope: string, limit = 6, windowMs = 60_000) => limited(`${scope}:${visitor(request.headers)}`, limit, windowMs);
