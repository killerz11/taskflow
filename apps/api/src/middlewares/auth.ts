import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { redis, refreshBlacklistKey } from "../config/redis";
import { UnauthorizedError, ForbiddenError } from "../utils/errors";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedError("No token provided");
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);

    if (payload.type !== "access") {
      throw new UnauthorizedError("Invalid token type");
    }

    // Check if this token has been blacklisted (logout scenario)
    const blacklisted = await redis.get(refreshBlacklistKey(token));
    if (blacklisted) {
      throw new UnauthorizedError("Token has been revoked");
    }

    req.user = payload;
    next();
  } catch (err: unknown) {
    if (err instanceof UnauthorizedError) {
      next(err);
    } else {
      // JsonWebTokenError, TokenExpiredError etc.
      next(new UnauthorizedError("Invalid or expired token"));
    }
  }
};

// Role guard — always used after authenticate
export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError());
    }
    next();
  };