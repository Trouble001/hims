import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../errors/app-error.js";
import type { 
  ListUsersQuery, 
  UpdateAdminProfileInput,
  UpdateInstituteSettingsInput,
} from "./admin.validation.js";

import type { UpdateStudentProfileInput } from "../student/student.validation.js";

import {
  getPendingStudents,
  getPendingTeachers,
  getAllStudents,
  getAllTeachers,
  getStudentDetails,
  getTeacherDetails,
  approveUser,
  rejectUser,
  suspendUser,
  reactivateUser,
  getAdminProfile,
  editAdminProfile,
  getInstituteSettings,
  editInstituteSettings,
  editStudentProfile
} from "./admin.service.js";

// Get pending students.
export const getPendingStudentsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const students = await getPendingStudents(
      req.authUser.instituteId
    );

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
};

// Get pending teachers.
export const getPendingTeachersController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const teachers = await getPendingTeachers(
      req.authUser.instituteId
    );

    res.status(200).json({
      success: true,
      count: teachers.length,
      teachers,
    });
  } catch (error) {
    next(error);
  }
};

// Approve user.
export const approveUserController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const result = await approveUser(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Reject user.
export const rejectUserController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const result = await rejectUser(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Suspend user.
export const suspendUserController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const result = await suspendUser(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate user.
export const reactivateUserController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const result = await reactivateUser(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all students with pagination and filters.
export const getAllStudentsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const { page, limit, search, status } =
      res.locals.validatedQuery as ListUsersQuery;

    const result = await getAllStudents(
      req.authUser.instituteId,
      page,
      limit,
      search,
      status
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all teachers with pagination and filters.
export const getAllTeachersController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const { page, limit, search, status } =
      res.locals.validatedQuery as ListUsersQuery;

    const result = await getAllTeachers(
      req.authUser.instituteId,
      page,
      limit,
      search,
      status
    );

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

// Get individual student details.
export const getStudentDetailsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const student = await getStudentDetails(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
};


// Get individual teacher details.
export const getTeacherDetailsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const teacher = await getTeacherDetails(
      req.authUser.instituteId,
      req.params.userId as string
    );

    res.status(200).json({
      success: true,
      teacher,
    });
  } catch (error) {
    next(error);
  }
};

// Get current admin profile.
export const getAdminProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const admin = await getAdminProfile(
      req.authUser.instituteId,
      req.authUser.id
    );

    res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    next(error);
  }
};

// Update current admin profile.
export const updateAdminProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const data = req.body as UpdateAdminProfileInput;

    const adminProfile = await editAdminProfile(
      req.authUser.instituteId,
      req.authUser.id,
      data
    );

    res.status(200).json({
      success: true,
      message: "Admin profile updated successfully",
      adminProfile,
    });
  } catch (error) {
    next(error);
  }
};

// Get institute settings.
export const getInstituteSettingsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const institute = await getInstituteSettings(
      req.authUser.instituteId
    );

    res.status(200).json({
      success: true,
      institute,
    });
  } catch (error) {
    next(error);
  }
};

// Update institute settings.
export const updateInstituteSettingsController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.authUser) {
      throw new AppError("Authentication required", 401);
    }

    const data = req.body as UpdateInstituteSettingsInput;

    const institute = await editInstituteSettings(
      req.authUser.instituteId,
      data
    );

    res.status(200).json({
      success: true,
      message: "Institute settings updated successfully",
      institute,
    });
  } catch (error) {
    next(error);
  }
};

// Update a student's profile by an admin.
export const updateStudentProfileByAdminController = async (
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
      req.params.userId as string,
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