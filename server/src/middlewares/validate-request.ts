import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

import { AppError } from "../errors/app-error.js";

export const validateRequest = (schema: ZodType) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      return next(
        new AppError(
          JSON.stringify(errors),
          400
        )
      );
    }

    req.body = result.data;
    next();
  };
};
