import { z } from "zod";

// Validate student profile updates.
export const updateStudentProfileSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must be at least 2 characters")
      .max(50, "First name cannot exceed 50 characters")
      .optional(),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must be at least 2 characters")
      .max(50, "Last name cannot exceed 50 characters")
      .optional(),

    fatherName: z
      .string()
      .trim()
      .min(2, "Father's name must be at least 2 characters")
      .max(50, "Father's name cannot exceed 50 characters")
      .optional(),

    gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),

    dateOfBirth: z.iso.date().nullable().optional(),

    address: z.string().trim().max(500).nullable().optional(),

    city: z.string().trim().max(100).nullable().optional(),

    state: z.string().trim().max(100).nullable().optional(),

    pinCode: z
      .string()
      .trim()
      .regex(/^[0-9]{6}$/, "PIN code must contain 6 digits")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "Provide at least one field to update" }
  );

export type UpdateStudentProfileInput = z.infer<
  typeof updateStudentProfileSchema
>;
