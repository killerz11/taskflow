import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import { sendError } from "../utils/response";

type Target = "body" | "query" | "params";

export const validate =
  (schema: ZodSchema, target: Target = "body") =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      sendError(res, "Validation failed", 422, errors);
      return;
    }

    // Replace with parsed/coerced values (important for query coercion)
    req[target] = result.data;
    next();
  };

const formatZodErrors = (error: ZodError): Record<string, string[]> => {
  return error.issues.reduce(
    (acc, issue) => {
      const path = issue.path.join(".") || "root";
      if (!acc[path]) acc[path] = [];
      acc[path].push(issue.message);
      return acc;
    },
    {} as Record<string, string[]>
  );
};