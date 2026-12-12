import { prisma } from "../../lib/prisma.js";
import type { UpdateStudentProfileInput } from "./student.validation.js";

// Find student profile within a specific institute.
export const findStudentProfile = (
  instituteId: string,
  userId: string
) => {
  return prisma.user.findFirst({
    where: {
      id: userId,
      instituteId,
      role: "STUDENT",
    },
    select: {
      id: true,
      studentId: true,
      email: true,
      phone: true,
      status: true,
      student: {
        select: {
          firstName: true,
          lastName: true,
          fatherName: true,
          gender: true,
          dateOfBirth: true,
          photo: true,
          address: true,
          city: true,
          state: true,
          pinCode: true,
          updatedAt: true,
        },
      },
    },
  });
};

// Update student profile within a specific institute.
export const updateStudentProfile = (
  instituteId: string,
  userId: string,
  data: UpdateStudentProfileInput
) => {
  return prisma.student.update({
    where: {
      userId,
      user: {
        instituteId,
        role: "STUDENT",
      },
    },
    data: {
      ...(data.firstName !== undefined && {
        firstName: data.firstName,
      }),
      ...(data.lastName !== undefined && {
        lastName: data.lastName,
      }),
      ...(data.fatherName !== undefined && {
        fatherName: data.fatherName,
      }),
      ...(data.gender !== undefined && {
        gender: data.gender,
      }),
      ...(data.dateOfBirth !== undefined && {
        dateOfBirth: data.dateOfBirth
          ? new Date(data.dateOfBirth)
          : null,
      }),
      ...(data.address !== undefined && {
        address: data.address,
      }),
      ...(data.city !== undefined && {
        city: data.city,
      }),
      ...(data.state !== undefined && {
        state: data.state,
      }),
      ...(data.pinCode !== undefined && {
        pinCode: data.pinCode,
      }),
    },
    select: {
      firstName: true,
      lastName: true,
      fatherName: true,
      gender: true,
      dateOfBirth: true,
      photo: true,
      address: true,
      city: true,
      state: true,
      pinCode: true,
      updatedAt: true,
    },
  });
};
