import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../errors/app-error.js";

export const validateParams = (
  schema: ZodType
): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      return next(
        new AppError(
          JSON.stringify(result.error.issues),
          400
        )
      );
    }

    req.params = result.data as typeof req.params;
    next();
  };
};