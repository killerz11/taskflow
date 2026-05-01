import jwt from "jsonwebtoken";
import { env } from "../config/env";

export type JwtPayload = {
  sub: string;       // userId
  email: string;
  role: string;
  type: "access" | "refresh";
};

export const signAccessToken = (payload: Omit<JwtPayload, "type">) => {
  return jwt.sign(
    { ...payload, type: "access" },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN } as jwt.SignOptions
  );
};

export const signRefreshToken = (payload: Omit<JwtPayload, "type">) => {
  return jwt.sign(
    { ...payload, type: "refresh" },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
  );
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
};

// Decode without verification (for getting expiry to set Redis TTL)
export const decodeToken = (token: string) => {
  return jwt.decode(token) as JwtPayload & { exp: number; iat: number };
};