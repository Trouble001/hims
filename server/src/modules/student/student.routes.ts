import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validateRequest } from "../../middlewares/validate-request.js";
import { updateStudentProfileSchema } from "./student.validation.js";
import {
  getStudentProfileController,
  updateStudentProfileController,
} from "./student.controller.js";

const router = Router({ mergeParams: true });

// All student routes require an authenticated student.
router.use(authenticate, authorize("STUDENT"));

// Get current student profile.
router.get("/profile", getStudentProfileController);

// Update current student profile.
router.patch(
  "/profile",
  validateRequest(updateStudentProfileSchema),
  updateStudentProfileController
);

export default router;
