import { prisma } from "../../lib/prisma.js";
import type { Prisma } from "../../generated/prisma/client.js";
import type { AccountStatus } from "../../generated/prisma/client.js";
import type { UpdateAdminProfileInput } from "./admin.validation.js";

// Find pending student registration requests.
export const findPendingStudents = (instituteId: string) => {
  return prisma.user.findMany({
    where: {
      instituteId,
      role: "STUDENT",
      status: "PENDING",
    },
    select: {
      id: true,
      studentId: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      student: {
        select: {
          firstName: true,
          lastName: true,
          fatherName: true,
          gender: true,
          dateOfBirth: true,
          photo: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Find pending teacher registration requests.
export const findPendingTeachers = (instituteId: string) => {
  return prisma.user.findMany({
    where: {
      instituteId,
      role: "TEACHER",
      status: "PENDING",
    },
    select: {
      id: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      teacher: {
        select: {
          firstName: true,
          lastName: true,
          qualification: true,
          designation: true,
          photo: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// Find a user within a specific institute.
export const findUserById = (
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
    },
  });
};

// Update user account status safely.
export const updateUserStatus = async (
  instituteId: string,
  userId: string,
  currentStatus: AccountStatus,
  newStatus: AccountStatus
) => {
  return prisma.user.updateMany({
    where: {
      id: userId,
      instituteId,
      status: currentStatus,
    },
    data: {
      status: newStatus,
      ...(newStatus === "SUSPENDED"
        ? { tokenVersion: { increment: 1 } }
        : {}),
    },
  });
};

// Find students with pagination, search, and status filtering.
export const findAllStudents = async (
  instituteId: string,
  page: number,
  limit: number,
  search?: string,
  status?: AccountStatus
) => {
  const where: Prisma.UserWhereInput = {
    instituteId,
    role: "STUDENT",
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { studentId: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            {
              student: {
                is: {
                  OR: [
                    { firstName: { contains: search, mode: "insensitive" } },
                    { lastName: { contains: search, mode: "insensitive" } },
                    { fatherName: { contains: search, mode: "insensitive" } },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  };

  const [students, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        studentId: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        student: {
          select: {
            firstName: true,
            lastName: true,
            fatherName: true,
            gender: true,
            photo: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { students, total };
};


// Find teachers with pagination, search, and status filtering.
export const findAllTeachers = async (
  instituteId: string,
  page: number,
  limit: number,
  search?: string,
  status?: AccountStatus
) => {
  const where: Prisma.UserWhereInput = {
    instituteId,
    role: "TEACHER",
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
            {
              teacher: {
                is: {
                  OR: [
                    { firstName: { contains: search, mode: "insensitive" } },
                    { lastName: { contains: search, mode: "insensitive" } },
                  ],
                },
              },
            },
          ],
        }
      : {}),
  };

  const [teachers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        teacher: {
          select: {
            firstName: true,
            lastName: true,
            qualification: true,
            designation: true,
            photo: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { teachers, total };
};

// Find complete student details within an institute.
export const findStudentById = (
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
      createdAt: true,
      updatedAt: true,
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
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
};

// Find complete teacher details within an institute.
export const findTeacherById = (
  instituteId: string,
  userId: string
) => {
  return prisma.user.findFirst({
    where: {
      id: userId,
      instituteId,
      role: "TEACHER",
    },
    select: {
      id: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      teacher: {
        select: {
          firstName: true,
          lastName: true,
          qualification: true,
          designation: true,
          photo: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
};

// Find the admin profile within a specific institute.
export const findAdminProfile = (
  instituteId: string,
  userId: string
) => {
  return prisma.user.findFirst({
    where: {
      id: userId,
      instituteId,
      role: "ADMIN",
    },
    select: {
      id: true,
      email: true,
      phone: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      adminProfile: {
        select: {
          firstName: true,
          lastName: true,
          photo: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });
};

// Update admin profile details within a specific institute.
export const updateAdminProfile = (
  instituteId: string,
  userId: string,
  data: UpdateAdminProfileInput
) => {
  return prisma.adminProfile.update({
    where: {
      userId,
      user: {
        instituteId,
        role: "ADMIN",
      },
    },
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
    },
    select: {
      firstName: true,
      lastName: true,
      photo: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

// Find institute settings by institute ID.
export const findInstituteSettings = (instituteId: string) => {
  return prisma.institute.findUnique({
    where: {
      id: instituteId,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      email: true,
      phone: true,
      address: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

// Update institute settings.
export const updateInstituteSettings = (
  instituteId: string,
  data: {
    name: string;
    email?: string;
    phone?: string;
    address?: string;
  }
) => {
  return prisma.institute.update({
    where: {
      id: instituteId,
    },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      email: true,
      phone: true,
      address: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};