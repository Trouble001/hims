import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/app-error.js";
import type { UpdateStudentProfileInput } from "./student.validation.js";
import {
  getStudentProfile,
  editStudentProfile,
} from "./student.service.js";

// Get current student profile.
export const getStudentProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const student = await getStudentProfile(
      req.authUser.instituteId,
      req.authUser.id
    );

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
};

// Update current student profile.
export const updateStudentProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const data = req.body as UpdateStudentProfileInput;

    const studentProfile = await editStudentProfile(
      req.authUser.instituteId,
      req.authUser.id,
      data
    );

    res.status(200).json({
      success: true,
      message: "Student profile updated successfully",
      studentProfile,
    });
  } catch (error) {
    next(error);
  }
};
