import Redis from "ioredis";
import { env } from "./env";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err.message);
});

redis.on("connect", () => {
  console.log("✅ Redis connected");
});

// ─── Helper keys ─────────────────────────────────────────────────────────────

// Key for blacklisted refresh tokens (logout / rotation)
export const refreshBlacklistKey = (token: string) =>
  `blacklist:refresh:${token}`;

// Key for optional: per-user request caching
export const userCacheKey = (userId: string, resource: string) =>
  `cache:${userId}:${resource}`;