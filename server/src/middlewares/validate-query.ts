import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../errors/app-error.js";

export const validateQuery = (
  schema: ZodType
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next(
        new AppError(
          JSON.stringify(result.error.issues),
          400
        )
      );
    }

    res.locals.validatedQuery = result.data;
    next();
  };
};