import { Router } from "express";
import type { RequestHandler } from "express";

import { AppError } from "../../errors/app-error.js";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validateRequest } from "../../middlewares/validate-request.js";
import { validateQuery } from "../../middlewares/validate-query.js";
import {
  userIdParamsSchema,
  listUsersQuerySchema,
  updateAdminProfileSchema,
  updateInstituteSettingsSchema,
} from "./admin.validation.js";

import { updateStudentProfileSchema } from "../student/student.validation.js";

import {
  getPendingStudentsController,
  getPendingTeachersController,
  getAllStudentsController,
  getAllTeachersController,
  getStudentDetailsController,
  getTeacherDetailsController,
  approveUserController,
  rejectUserController,
  suspendUserController,
  reactivateUserController,
  getAdminProfileController,
  updateAdminProfileController,
  getInstituteSettingsController,
  updateInstituteSettingsController,
  updateStudentProfileByAdminController,
} from "./admin.controller.js";

const router = Router({ mergeParams: true });

// Validate user ID route parameters.
const validateUserId: RequestHandler = (req, _res, next) => {
  const result = userIdParamsSchema.safeParse(req.params);

  if (!result.success) {
    return next(new AppError("Invalid user ID", 400));
  }

  next();
};

// All routes require an authenticated admin.
router.use(authenticate, authorize("ADMIN"));

// Get current admin profile.
router.get("/profile", getAdminProfileController);

// Update current admin profile.
router.patch(
  "/profile",
  validateRequest(updateAdminProfileSchema),
  updateAdminProfileController
);

// Get institute settings.
router.get(
  "/institute",
  getInstituteSettingsController
);

// Update institute settings.
router.patch(
  "/institute",
  validateRequest(updateInstituteSettingsSchema),
  updateInstituteSettingsController
);

// Pending registration requests.
router.get("/students/pending", getPendingStudentsController);
router.get("/teachers/pending", getPendingTeachersController);

// List all students
router.get(
  "/students",
  validateQuery(listUsersQuerySchema),
  getAllStudentsController
);

// Get individual student details.
router.get(
  "/students/:userId",
  validateUserId,
  getStudentDetailsController
);

router.patch(
  "/students/:userId",
  validateUserId,
  validateRequest(updateStudentProfileSchema),
  updateStudentProfileByAdminController
);

// List all teachers.
router.get(
  "/teachers",
  validateQuery(listUsersQuerySchema),
  getAllTeachersController
);

// Get individual teacher details.
router.get(
  "/teachers/:userId",
  validateUserId,
  getTeacherDetailsController
);

// Account status management.
router.patch(
  "/users/:userId/approve",
  validateUserId,
  approveUserController
);

router.patch(
  "/users/:userId/reject",
  validateUserId,
  rejectUserController
);

router.patch(
  "/users/:userId/suspend",
  validateUserId,
  suspendUserController
);

router.patch(
  "/users/:userId/reactivate",
  validateUserId,
  reactivateUserController
);

export default router;
