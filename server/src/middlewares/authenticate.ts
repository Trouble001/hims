
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { AppError } from "../errors/app-error.js";

import {
  findUserById,
  findInstituteById,
  findInstituteBySlug
} from "../modules/auth/auth.repository.js";

import type {
  AuthTokenPayload,
  AuthenticatedUser,
} from "../modules/auth/auth.types.js";

const COOKIE_NAME = "hims_token";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
      throw new AppError("Authentication required", 401);
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.userId !== "string" ||
      typeof decoded.instituteId !== "string" ||
      typeof decoded.tokenVersion !== "number" ||
      !["ADMIN", "TEACHER", "STUDENT"].includes(decoded.role)
    ) {
      throw new AppError("Invalid authentication token", 401);
    }

    const payload = decoded as AuthTokenPayload;

    // Ensure the token belongs to the institute in the URL.
    const instituteSlug = req.params.instituteSlug;

    if (instituteSlug !== undefined) {
        if (typeof instituteSlug !== "string") {
            throw new AppError("Invalid institute access", 403);
        }

        const institute = await findInstituteBySlug(instituteSlug);

        if (
            !institute ||
            !institute.isActive ||
            institute.id !== payload.instituteId
        ) {
            throw new AppError("Invalid institute access", 403);
        }
    }

    const user = await findUserById(
      payload.instituteId,
      payload.userId
    );

    if (!user || user.status !== "ACTIVE") {
      throw new AppError("Account is not active", 403);
    }

    if (user.tokenVersion !== payload.tokenVersion) {
      throw new AppError("Session expired. Please log in again.", 401);
    }

    const institute = await findInstituteById(payload.instituteId);

    if (!institute || !institute.isActive) {
      throw new AppError("Institute is inactive", 403);
    }

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      instituteId: user.instituteId,
      role: user.role,
      status: user.status,
      tokenVersion: user.tokenVersion,
    };

    req.authUser = authenticatedUser;

    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError("Invalid or expired authentication token", 401)
    );
  }
};
