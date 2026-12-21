// Small in-memory rate limiter for public form endpoints.
// It is per server instance: on serverless hosting each instance keeps its own count,
// so treat it as a brake on casual abuse, not a guarantee.
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
    }
    recent.push(now);
    hits.set(key, recent);

    // Keep the map from growing without bound.
    if (hits.size > 5000) {
        for (const [k, times] of hits) {
            if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
    }
    return true;
}

export function clientIp(req: Request): string {
    const forwarded = req.headers.get("x-forwarded-for");
    return forwarded?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}
