import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/app-error.js";
import {
  registerStudent,
  registerTeacher,
  login,
  logout,
  getAuthCookieOptions,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword,
} from "./auth.service.js";

import type {
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./auth.validation.js";

const COOKIE_NAME = "hims_token";

export const studentRegistrationController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const instituteSlug = req.params.instituteSlug as string;

    const result = await registerStudent(instituteSlug, req.body);

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const teacherRegistrationController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const instituteSlug = req.params.instituteSlug as string;

    const result = await registerTeacher(instituteSlug, req.body);

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const instituteSlug = req.params.instituteSlug as string;

    const result = await login(instituteSlug, req.body);

    res.cookie(COOKIE_NAME, result.token, {
      ...getAuthCookieOptions(),
      maxAge: 3 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// Profile controller
export const getMeController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const user = await getCurrentUser(
      req.authUser.instituteId,
      req.authUser.id
    );

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Change password controller
export const changePasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const result = await changePassword(
      req.authUser.instituteId,
      req.authUser.id,
      req.body
    );

    res.clearCookie(COOKIE_NAME, getAuthCookieOptions());

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};


export const logoutController = (
  _req: Request,
  res: Response
) => {
  res.clearCookie(COOKIE_NAME, getAuthCookieOptions());

  res.status(200).json({
    success: true,
    ...logout(),
  });
};


// Forgot password controller
export const forgotPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const instituteSlug = req.params.instituteSlug as string;

    const result = await forgotPassword(
      instituteSlug,
      req.body as ForgotPasswordInput
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Reset password controller
export const resetPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const instituteSlug = req.params.instituteSlug as string;

    const result = await resetPassword(
      instituteSlug,
      req.body as ResetPasswordInput
    );

    res.clearCookie(
      COOKIE_NAME,
      getAuthCookieOptions()
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

