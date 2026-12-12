
import { prisma } from "../../lib/prisma.js";
import type {
  StudentRegistrationInput,
  TeacherRegistrationInput,
} from "./auth.validation.js";

// ============================================
// INSTITUTE QUERIES
// ============================================

// Find institute by ID.
export const findInstituteById = (instituteId: string) => {
  return prisma.institute.findUnique({
    where: { id: instituteId },
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
    },
  });
};

// Find institute by unique slug.
export const findInstituteBySlug = (slug: string) => {
  return prisma.institute.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
    },
  });
};

// ============================================
// USER QUERIES
// ============================================

// Find user by phone within an institute.
export const findUserByPhone = (
  instituteId: string,
  phone: string
) => {
  return prisma.user.findUnique({
    where: {
      instituteId_phone: {
        instituteId,
        phone,
      },
    },
  });
};

// Find user by email within an institute.
export const findUserByEmail = (
  instituteId: string,
  email: string
) => {
  return prisma.user.findUnique({
    where: {
      instituteId_email: {
        instituteId,
        email: email.trim().toLowerCase(),
      },
    },
  });
};

// Find user by Student ID within an institute.
export const findUserByStudentId = (
  instituteId: string,
  studentId: string
) => {
  return prisma.user.findUnique({
    where: {
      instituteId_studentId: {
        instituteId,
        studentId,
      },
    },
  });
};

// Find user by ID within an institute.
export const findUserById = (
  instituteId: string,
  userId: string
) => {
  return prisma.user.findFirst({
    where: {
      id: userId,
      instituteId,
    },
  });
};

// Find user with profile details.
export const findUserWithProfile = (
  instituteId: string,
  userId: string
) => {
  return prisma.user.findFirst({
    where: {
      id: userId,
      instituteId,
    },
    select: {
      id: true,
      instituteId: true,
      role: true,
      status: true,
      email: true,
      phone: true,
      studentId: true,
      student: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      teacher: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
    },
  });
};

// ============================================
// STUDENT REGISTRATION
// ============================================

type StudentRegistrationData = Omit<
  StudentRegistrationInput,
  "password"
>;

export const createStudentAccount = async (
  instituteId: string,
  input: StudentRegistrationData,
  passwordHash: string
) => {
  return prisma.$transaction(async (tx) => {
    // Atomically increment the institute's student sequence.
    const institute = await tx.institute.update({
      where: { id: instituteId },
      data: {
        studentSequence: {
          increment: 1,
        },
      },
      select: {
        studentSequence: true,
      },
    });

    // Generate unique Student ID.
    const studentId = `HT${String(
      institute.studentSequence
    ).padStart(8, "0")}`;

    // Create user and student profile together.
    return tx.user.create({
      data: {
        instituteId,
        studentId,
        email: input.email
          ? input.email.trim().toLowerCase()
          : null,
        phone: input.phone,
        passwordHash,
        role: "STUDENT",
        status: "PENDING",

        student: {
          create: {
            firstName: input.firstName,
            lastName: input.lastName,
            fatherName: input.fatherName,
            gender: input.gender,
            dateOfBirth: input.dateOfBirth
              ? new Date(`${input.dateOfBirth}T00:00:00.000Z`)
              : null,
            address: input.address,
            city: input.city,
            state: input.state,
            pinCode: input.pinCode,
          },
        },
      },
      select: {
        id: true,
        instituteId: true,
        studentId: true,
        email: true,
        phone: true,
        role: true,
        status: true,
      },
    });
  });
};

// ============================================
// TEACHER REGISTRATION
// ============================================

type TeacherRegistrationData = Omit<
  TeacherRegistrationInput,
  "password"
>;

export const createTeacherAccount = async (
  instituteId: string,
  input: TeacherRegistrationData,
  passwordHash: string
) => {
  return prisma.user.create({
    data: {
      instituteId,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      passwordHash,
      role: "TEACHER",
      status: "PENDING",

      teacher: {
        create: {
          firstName: input.firstName,
          lastName: input.lastName,
          qualification: input.qualification,
          designation: input.designation,
        },
      },
    },
    select: {
      id: true,
      instituteId: true,
      email: true,
      phone: true,
      role: true,
      status: true,
    },
  });
};

// ============================================
// PASSWORD UPDATE
// ============================================

export const updateUserPassword = (
  instituteId: string,
  userId: string,
  passwordHash: string
) => {
  return prisma.user.updateMany({
    where: {
      id: userId,
      instituteId,
    },
    data: {
      passwordHash,
      tokenVersion: {
        increment: 1,
      },
    },
  });
};

// ============================================
// PASSWORD RESET
// ============================================

// Create a reset token and invalidate previous unused tokens.
export const createPasswordResetToken = async (
  userId: string,
  tokenHash: string,
  expiresAt: Date
) => {
  return prisma.$transaction(async (tx) => {
    const now = new Date();

    await tx.passwordResetToken.updateMany({
      where: {
        userId,
        usedAt: null,
      },
      data: {
        usedAt: now,
      },
    });

    return tx.passwordResetToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });
  });
};

// Find a reset token by its SHA-256 hash.
export const findPasswordResetToken = (
  tokenHash: string
) => {
  return prisma.passwordResetToken.findUnique({
    where: {
      tokenHash,
    },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      usedAt: true,
    },
  });
};

// Consume a reset token and update the password atomically.
export const consumePasswordResetToken = async (
  tokenHash: string,
  passwordHash: string
): Promise<boolean> => {
  return prisma.$transaction(async (tx) => {
    const now = new Date();

    const token = await tx.passwordResetToken.findUnique({
      where: {
        tokenHash,
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!token) {
      return false;
    }

    // Only one request can successfully consume this token.
    const consumedToken = await tx.passwordResetToken.updateMany({
      where: {
        id: token.id,
        usedAt: null,
        expiresAt: {
          gt: now,
        },
      },
      data: {
        usedAt: now,
      },
    });

    if (consumedToken.count !== 1) {
      return false;
    }

    // Update password and invalidate existing sessions.
    await tx.user.update({
      where: {
        id: token.userId,
      },
      data: {
        passwordHash,
        tokenVersion: {
          increment: 1,
        },
      },
    });

    return true;
  });
};