import { z } from "zod";

// Common validation rules
const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{10,15}$/, "Enter a valid phone number");

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(128, "Password cannot exceed 128 characters");

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must contain at least 2 characters")
  .max(50, "Name cannot exceed 50 characters");

// Student registration
export const studentRegistrationSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  fatherName: nameSchema,

  gender: z.enum(["MALE", "FEMALE", "OTHER"]),

  dateOfBirth: z.iso.date().optional(),

  phone: phoneSchema,
  email: z.email().optional(),

  password: passwordSchema,

  address: z.string().trim().max(250).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  pinCode: z.string().trim().max(10).optional(),
});

// Teacher registration
export const teacherRegistrationSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,

  email: z.email(),
  phone: phoneSchema,

  password: passwordSchema,

  qualification: z.string().trim().max(150).optional(),
  designation: z.string().trim().max(100).optional(),
});

// Login
// Students use their Student ID.
// Teachers and admins use their email.
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or Student ID is required"),
  password: z.string().min(1, "Password is required"),
});

// Change password
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

// Forgot password
export const forgotPasswordSchema = z.object({
  email: z.email(),
});

// Reset password
export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: passwordSchema,
});

// Inferred TypeScript types
export type StudentRegistrationInput = z.infer<
  typeof studentRegistrationSchema
>;

export type TeacherRegistrationInput = z.infer<
  typeof teacherRegistrationSchema
>;

export type LoginInput = z.infer<typeof loginSchema>;

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;