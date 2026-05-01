import bcrypt from "bcryptjs";
import { prisma } from "@taskflow/db";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  decodeToken,
} from "../utils/jwt";
import { redis, refreshBlacklistKey } from "../config/redis";
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from "../utils/errors";
import type { RegisterInput, LoginInput } from "@taskflow/types";

const BCRYPT_ROUNDS = 12;

export const AuthService = {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });
    if (existing) throw new ConflictError("Email already in use");

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    const tokens = generateTokenPair(user.id, user.email, user.role);
    await storeRefreshToken(user.id, tokens.refreshToken);

    return { user, ...tokens };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    // Constant-time compare to prevent user enumeration timing attacks
    const dummyHash =
      "$2b$12$invalidhashpaddingtomatchbcrypttiming00000000000000000";
    const passwordHash = user?.passwordHash ?? dummyHash;
    const valid = await bcrypt.compare(input.password, passwordHash);

    if (!user || !valid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const tokens = generateTokenPair(user.id, user.email, user.role);
    await storeRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      ...tokens,
    };
  },

  async refresh(refreshToken: string) {
    // 1. Verify signature
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError("Invalid refresh token");
    }

    // 2. Check Redis blacklist (revoked via logout or rotation)
    const blacklisted = await redis.get(refreshBlacklistKey(refreshToken));
    if (blacklisted) throw new UnauthorizedError("Refresh token revoked");

    // 3. Check DB record exists and is not revoked
    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { select: { id: true, email: true, role: true } } },
    });

    if (!stored || stored.revokedAt) {
      throw new UnauthorizedError("Refresh token invalid or revoked");
    }

    // 4. Rotate — blacklist old token immediately
    await Promise.all([
      redis.setex(
        refreshBlacklistKey(refreshToken),
        7 * 24 * 60 * 60, // 7 days TTL matches token lifetime
        "1"
      ),
      prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date() },
      }),
    ]);

    // 5. Issue new pair
    const tokens = generateTokenPair(
      stored.user.id,
      stored.user.email,
      stored.user.role
    );
    await storeRefreshToken(stored.user.id, tokens.refreshToken);

    return tokens;
  },

  async logout(refreshToken: string) {
    // Blacklist the refresh token in Redis
    const decoded = decodeToken(refreshToken);
    const ttl = decoded?.exp
      ? Math.max(decoded.exp - Math.floor(Date.now() / 1000), 1)
      : 7 * 24 * 60 * 60;

    await Promise.all([
      redis.setex(refreshBlacklistKey(refreshToken), ttl, "1"),
      prisma.refreshToken
        .updateMany({
          where: { token: refreshToken, revokedAt: null },
          data: { revokedAt: new Date() },
        })
        .catch(() => {}), // Non-critical if token not in DB
    ]);
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    if (!user) throw new NotFoundError("User");
    return user;
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateTokenPair(userId: string, email: string, role: string) {
  const base = { sub: userId, email, role };
  return {
    accessToken: signAccessToken(base),
    refreshToken: signRefreshToken(base),
  };
}

async function storeRefreshToken(userId: string, token: string) {
  const decoded = decodeToken(token);
  await prisma.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt: new Date(decoded.exp * 1000),
    },
  });
}
