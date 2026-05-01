import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { sendError } from "../utils/response";
import { env } from "../config/env";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // Operational errors (our own AppError subclasses)
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }

  // Prisma known errors
  if (err.constructor.name === "PrismaClientKnownRequestError") {
    const prismaErr = err as unknown as { code: string; meta?: { target?: string[] } };

    if (prismaErr.code === "P2002") {
      const field = prismaErr.meta?.target?.[0] ?? "field";
      return sendError(res, `${field} already exists`, 409);
    }
    if (prismaErr.code === "P2025") {
      return sendError(res, "Record not found", 404);
    }
  }

  // Unknown / programmer errors — don't leak details in production
  console.error("Unhandled error:", err);
  return sendError(
    res,
    env.NODE_ENV === "development" ? err.message : "Internal server error",
    500
  );
};

// Catch-all for unmatched routes
export const notFoundHandler = (_req: Request, res: Response) => {
  sendError(res, "Route not found", 404);
};