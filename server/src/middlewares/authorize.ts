import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/app-error.js";
import type { UserRole } from "../generated/prisma/client.js";

export const authorize = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.authUser) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      return next(
        new AppError("You are not authorized to access this resource", 403)
      );
    }

    next();
  };
};
