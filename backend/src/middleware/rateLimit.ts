import type { RequestHandler } from "express";

const windowMs = 60_000;
const maxClients = 10_000;

export function rateLimit(maxRequests: number): RequestHandler {
  const requestCounts = new Map<string, number>();
  let resetAt = Date.now() + windowMs;

  return (req, res, next) => {
    const now = Date.now();
    if (now >= resetAt) {
      requestCounts.clear();
      resetAt = now + windowMs;
    }

    const client = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const count = requestCounts.get(client) ?? 0;
    if (count >= maxRequests || (count === 0 && requestCounts.size >= maxClients)) {
      res.set("Retry-After", String(Math.ceil((resetAt - now) / 1000)));
      res.status(429).json({ error: "Too many requests. Try again shortly." });
      return;
    }

    requestCounts.set(client, count + 1);
    next();
  };
}
