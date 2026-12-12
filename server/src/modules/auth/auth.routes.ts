import { Router } from "express";

import {
  studentRegistrationSchema,
  teacherRegistrationSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation.js";

import {
  studentRegistrationController,
  teacherRegistrationController,
  loginController,
  getMeController,
  logoutController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
} from "./auth.controller.js";

import { validateRequest } from "../../middlewares/validate-request.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authRateLimiter } from "../../middlewares/auth-rate-limiter.js";

const router = Router({
  mergeParams: true,
});

// Student registration
router.post(
  "/register/student",
  authRateLimiter,
  validateRequest(studentRegistrationSchema),
  studentRegistrationController
);

// Teacher registration
router.post(
  "/register/teacher",
  authRateLimiter,
  validateRequest(teacherRegistrationSchema),
  teacherRegistrationController
);

// Login
router.post(
  "/login",
  authRateLimiter,
  validateRequest(loginSchema),
  loginController
);

// Profile (/me)
router.get(
  "/me",
  authenticate,
  getMeController
);

// Change password
router.patch(
  "/change-password",
  authenticate,
  validateRequest(changePasswordSchema),
  changePasswordController
);


// Forgot password
router.post(
  "/forgot-password",
  authRateLimiter,
  validateRequest(forgotPasswordSchema),
  forgotPasswordController
);

// Reset password
router.post(
  "/reset-password",
  authRateLimiter,
  validateRequest(resetPasswordSchema),
  resetPasswordController
);


// Logout
router.post(
  "/logout",
  logoutController
);

export default router;