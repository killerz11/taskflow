import { Response } from "express";
import type { ApiResponse } from "@taskflow/types";

export const sendSuccess = <T>(
  res: Response,
  message: string,
  data?: T,
  statusCode = 200,
  meta?: ApiResponse<T>["meta"]
) => {
  const payload: ApiResponse<T> = { success: true, message, data, meta };
  return res.status(statusCode).json(payload);
};

export const sendError = (
  res: Response,
  message: string,
  statusCode = 400,
  errors?: Record<string, string[]>
) => {
  const payload: ApiResponse = { success: false, message, errors };
  return res.status(statusCode).json(payload);
};