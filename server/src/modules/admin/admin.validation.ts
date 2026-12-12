import { z } from "zod";

// Validate user ID route parameters.
export const userIdParamsSchema = z.object({
  userId: z.uuid("Invalid user ID"),
});

export type UserIdParams = z.infer<
  typeof userIdParamsSchema
>;


// Validate pagination and filters for user lists.
export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  status: z
    .enum(["PENDING", "ACTIVE", "REJECTED", "SUSPENDED"])
    .optional(),
});

export type ListUsersQuery = z.infer<
  typeof listUsersQuerySchema
>;

// Validate admin profile updates.
export const updateAdminProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name cannot exceed 50 characters"),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name cannot exceed 50 characters"),
});

export type UpdateAdminProfileInput = z.infer<
  typeof updateAdminProfileSchema
>;

// Validate institute settings updates.
export const updateInstituteSettingsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Institute name must be at least 2 characters")
    .max(100, "Institute name cannot exceed 100 characters"),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .optional(),

  phone: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9]{10,15}$/,
      "Please provide a valid phone number"
    )
    .optional(),

  address: z
    .string()
    .trim()
    .max(500, "Address cannot exceed 500 characters")
    .optional(),
});

export type UpdateInstituteSettingsInput = z.infer<
  typeof updateInstituteSettingsSchema
>;