import { AppError } from "../../errors/app-error.js";
import {
  findStudentProfile,
  updateStudentProfile,
} from "./student.repository.js";
import type { UpdateStudentProfileInput } from "./student.validation.js";

// Get student profile.
export const getStudentProfile = async (
  instituteId: string,
  userId: string
) => {
  const student = await findStudentProfile(instituteId, userId);

  if (!student) {
    throw new AppError("Student not found", 404);
  }

  if (!student.student) {
    throw new AppError("Student profile not found", 404);
  }

  return student;
};

// Edit student profile.
export const editStudentProfile = async (
  instituteId: string,
  userId: string,
  data: UpdateStudentProfileInput
) => {
  const student = await findStudentProfile(instituteId, userId);

  if (!student) {
    throw new AppError("Student not found", 404);
  }

  if (!student.student) {
    throw new AppError("Student profile not found", 404);
  }

  return updateStudentProfile(instituteId, userId, data);
};