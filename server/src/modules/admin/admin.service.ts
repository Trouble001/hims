import { AppError } from "../../errors/app-error.js";
import type { AccountStatus } from "../../generated/prisma/client.js";
import type { UpdateAdminProfileInput, UpdateInstituteSettingsInput, } from "./admin.validation.js";
import type { UpdateStudentProfileInput } from "../student/student.validation.js";

import {
  findPendingStudents,
  findPendingTeachers,
  findUserById,
  updateUserStatus,
  findAllStudents,
  findAllTeachers,
  findStudentById,
  findTeacherById,
  findAdminProfile,
  updateAdminProfile,
  findInstituteSettings,
  updateInstituteSettings,
} from "./admin.repository.js";
import { updateStudentProfile } from "../student/student.repository.js";

// List pending student applications.
export const getPendingStudents = async (instituteId: string) => {
  return findPendingStudents(instituteId);
};

// List pending teacher applications.
export const getPendingTeachers = async (instituteId: string) => {
  return findPendingTeachers(instituteId);
};

// Change account status.
const changeAccountStatus = async (
  instituteId: string,
  userId: string,
  allowedRoles: ("STUDENT" | "TEACHER")[],
  currentStatus: AccountStatus,
  newStatus: AccountStatus
) => {
  const user = await findUserById(instituteId, userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (!allowedRoles.includes(user.role as "STUDENT" | "TEACHER")) {
    throw new AppError(
      "This operation is not allowed for this account",
      403
    );
  }

  if (user.status !== currentStatus) {
    throw new AppError(
      `Only ${currentStatus.toLowerCase()} accounts can be ${newStatus.toLowerCase()}`,
      400
    );
  }

  const result = await updateUserStatus(
    instituteId,
    userId,
    currentStatus,
    newStatus
  );

  if (result.count !== 1) {
    throw new AppError(
      "Account status changed. Please refresh and try again.",
      409
    );
  }

  return {
    message: `Account ${newStatus.toLowerCase()} successfully`,
  };
};

// Approve student or teacher.
export const approveUser = (
  instituteId: string,
  userId: string
) => {
  return changeAccountStatus(
    instituteId,
    userId,
    ["STUDENT", "TEACHER"],
    "PENDING",
    "ACTIVE"
  );
};

// Reject student or teacher.
export const rejectUser = (
  instituteId: string,
  userId: string
) => {
  return changeAccountStatus(
    instituteId,
    userId,
    ["STUDENT", "TEACHER"],
    "PENDING",
    "REJECTED"
  );
};

// Suspend student or teacher.
export const suspendUser = (
  instituteId: string,
  userId: string
) => {
  return changeAccountStatus(
    instituteId,
    userId,
    ["STUDENT", "TEACHER"],
    "ACTIVE",
    "SUSPENDED"
  );
};

// Reactivate student or teacher.
export const reactivateUser = (
  instituteId: string,
  userId: string
) => {
  return changeAccountStatus(
    instituteId,
    userId,
    ["STUDENT", "TEACHER"],
    "SUSPENDED",
    "ACTIVE"
  );
};


// Get all students with pagination and filters.
export const getAllStudents = async (
  instituteId: string,
  page: number,
  limit: number,
  search?: string,
  status?: AccountStatus
) => {
  const result = await findAllStudents(
    instituteId,
    page,
    limit,
    search,
    status
  );

  return {
    students: result.students,
    pagination: {
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    },
  };
};

// Get all teachers with pagination and filters.
export const getAllTeachers = async (
  instituteId: string,
  page: number,
  limit: number,
  search?: string,
  status?: AccountStatus
) => {
  const result = await findAllTeachers(
    instituteId,
    page,
    limit,
    search,
    status
  );

  return {
    teachers: result.teachers,
    pagination: {
      total: result.total,
      page,
      limit,
      totalPages: Math.ceil(result.total / limit),
    },
  };
};

// Get complete details of a student.
export const getStudentDetails = async (
  instituteId: string,
  userId: string
) => {
  const student = await findStudentById(instituteId, userId);

  if (!student) {
    throw new AppError("Student not found", 404);
  }

  return student;
};

// Get complete details of a teacher.
export const getTeacherDetails = async (
  instituteId: string,
  userId: string
) => {
  const teacher = await findTeacherById(instituteId, userId);

  if (!teacher) {
    throw new AppError("Teacher not found", 404);
  }

  return teacher;
};

// Get the current admin profile.
export const getAdminProfile = async (
  instituteId: string,
  userId: string
) => {
  const admin = await findAdminProfile(instituteId, userId);

  if (!admin) {
    throw new AppError("Admin not found", 404);
  }

  if (!admin.adminProfile) {
    throw new AppError("Admin profile not found", 404);
  }

  return admin;
};

// Update the current admin profile.
export const editAdminProfile = async (
  instituteId: string,
  userId: string,
  data: UpdateAdminProfileInput
) => {
  const admin = await findAdminProfile(instituteId, userId);

  if (!admin) {
    throw new AppError("Admin not found", 404);
  }

  if (!admin.adminProfile) {
    throw new AppError("Admin profile not found", 404);
  }

  return updateAdminProfile(instituteId, userId, data);
};

// Get institute settings.
export const getInstituteSettings = async (
  instituteId: string
) => {
  const institute = await findInstituteSettings(instituteId);

  if (!institute) {
    throw new AppError("Institute not found", 404);
  }

  return institute;
};

// Update institute settings.
export const editInstituteSettings = async (
  instituteId: string,
  data: UpdateInstituteSettingsInput
) => {
  const institute = await findInstituteSettings(instituteId);

  if (!institute) {
    throw new AppError("Institute not found", 404);
  }

  return updateInstituteSettings(instituteId, data);
};

// Update a student's profile by an admin.
export const editStudentProfile = async (
  instituteId: string,
  userId: string,
  data: UpdateStudentProfileInput
) => {
  const student = await findStudentById(instituteId, userId);

  if (!student) {
    throw new AppError("Student not found", 404);
  }

  if (!student.student) {
    throw new AppError("Student profile not found", 404);
  }

  return updateStudentProfile(instituteId, userId, data);
};