
import "dotenv/config";
import { z } from "zod";

// Treat empty environment variables as undefined.
const optionalEnvString = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : value,
  z.string().trim().optional()
);

const optionalEnvEmail = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : value,
  z.string().trim().email().optional()
);

const optionalEnvUrl = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? undefined
      : value,
  z.string().url().optional()
);

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),

    PORT: z.coerce.number().default(5000),

    CLIENT_URL: z.string().url(),

    DATABASE_URL: z.string().min(1),

    JWT_SECRET: z.string().min(32),

    JWT_EXPIRES_IN: z.string().default("3d"),

    // SMTP configuration
    SMTP_HOST: optionalEnvString,
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: optionalEnvString,
    SMTP_PASS: optionalEnvString,
    MAIL_FROM: optionalEnvEmail,

    // Frontend password-reset page
    PASSWORD_RESET_URL: optionalEnvUrl,

    // Initial admin bootstrap configuration
    HIMS_INSTITUTE_SLUG: z.string().trim().min(1),

    HIMS_ADMIN_EMAIL: z.email(),

    HIMS_ADMIN_PHONE: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/),

    HIMS_ADMIN_PASSWORD: z
      .string()
      .min(12, "Admin password must contain at least 12 characters")
      .max(128),
    })
  .superRefine((data, ctx) => {
    const smtpValues = [
      data.SMTP_HOST,
      data.SMTP_USER,
      data.SMTP_PASS,
      data.MAIL_FROM,
    ];

    const smtpConfigured = smtpValues.some(
      (value) => value !== undefined
    );

    if (smtpConfigured) {
      const requiredFields = [
        "SMTP_HOST",
        "SMTP_USER",
        "SMTP_PASS",
        "MAIL_FROM",
      ] as const;

      for (const field of requiredFields) {
        if (!data[field]) {
          ctx.addIssue({
            code: "custom",
            path: [field],
            message: `${field} is required when SMTP is configured`,
          });
        }
      }
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment variables:",
    z.flattenError(parsedEnv.error).fieldErrors
  );

  process.exit(1);
}

export const env = parsedEnv.data;