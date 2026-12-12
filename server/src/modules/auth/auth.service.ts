import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { sendEmail } from "../../lib/email.js";

import { env } from "../../config/env.js";
import { AppError } from "../../errors/app-error.js";

import {
  findInstituteBySlug,
  findUserByPhone,
  findUserByEmail,
  findUserById,
  findUserByStudentId,
  findUserWithProfile,
  createStudentAccount,
  createTeacherAccount,
  updateUserPassword,
  createPasswordResetToken,
  findPasswordResetToken,
  consumePasswordResetToken,
} from "./auth.repository.js";

import type {
  StudentRegistrationInput,
  TeacherRegistrationInput,
  LoginInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./auth.validation.js";

import type { AuthTokenPayload } from "./auth.types.js";

// Get active institute
const getActiveInstitute = async (slug: string) => {
  const institute = await findInstituteBySlug(slug);

  if (!institute || !institute.isActive) {
    throw new AppError("Institute not found or inactive", 404);
  }

  return institute;
};

// Generate auth token
const generateAuthToken = (payload: AuthTokenPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
};

// Register student
export const registerStudent = async (
  instituteSlug: string,
  input: StudentRegistrationInput
) => {
  const institute = await getActiveInstitute(instituteSlug);

  const existingPhone = await findUserByPhone(
    institute.id,
    input.phone
  );

  if (existingPhone) {
    throw new AppError("Phone number already registered", 409);
  }

  if (input.email) {
    const existingEmail = await findUserByEmail(
      institute.id,
      input.email
    );

    if (existingEmail) {
      throw new AppError("Email already registered", 409);
    }
  }

  const passwordHash = await argon2.hash(input.password);

  const { password: _password, ...studentData } = input;

  const user = await createStudentAccount(
    institute.id,
    studentData,
    passwordHash
  );

  return {
    message: "Student registration submitted for approval",
    user,
  };
};

// Teacher registration
export const registerTeacher = async (
  instituteSlug: string,
  input: TeacherRegistrationInput
) => {
  const institute = await getActiveInstitute(instituteSlug);

  const existingEmail = await findUserByEmail(
    institute.id,
    input.email
  );

  if (existingEmail) {
    throw new AppError("Email already registered", 409);
  }

  const existingPhone = await findUserByPhone(
    institute.id,
    input.phone
  );

  if (existingPhone) {
    throw new AppError("Phone number already registered", 409);
  }

  const passwordHash = await argon2.hash(input.password);

  const { password: _password, ...teacherData } = input;

  const user = await createTeacherAccount(
    institute.id,
    teacherData,
    passwordHash
  );

  return {
    message: "Teacher registration submitted for approval",
    user,
  };
};

// Login user
export const login = async (
  instituteSlug: string,
  input: LoginInput
) => {
  const institute = await getActiveInstitute(instituteSlug);

  const identifier = input.identifier.trim();

  const user = identifier.includes("@")
    ? await findUserByEmail(institute.id, identifier.toLowerCase())
    : await findUserByStudentId(institute.id, identifier.toUpperCase());

  if (!user) {
    throw new AppError("Invalid login credentials", 401);
  }

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    input.password
  );

  if (!passwordMatches) {
    throw new AppError("Invalid login credentials", 401);
  }

  if (user.status !== "ACTIVE") {
    throw new AppError("Your account is not active", 403);
  }

  const token = generateAuthToken({
    userId: user.id,
    instituteId: user.instituteId,
    role: user.role,
    tokenVersion: user.tokenVersion,
  });

  return {
    token,
    user: {
      id: user.id,
      instituteId: user.instituteId,
      role: user.role,
      email: user.email,
      phone: user.phone,
      studentId: user.studentId,
    },
  };
};

// Get current loggedin user
export const getCurrentUser = async (
  instituteId: string,
  userId: string
) => {
  const user = await findUserWithProfile(instituteId, userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

// Get Auth Cookie option
export const getAuthCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});

// Change password
export const changePassword = async (
  instituteId: string,
  userId: string,
  input: ChangePasswordInput
) => {
  const user = await findUserById(instituteId, userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const passwordMatches = await argon2.verify(
    user.passwordHash,
    input.currentPassword
  );

  if (!passwordMatches) {
    throw new AppError("Current password is incorrect", 400);
  }

  if (input.currentPassword === input.newPassword) {
    throw new AppError(
      "New password must be different from the current password",
      400
    );
  }

  const passwordHash = await argon2.hash(input.newPassword);

  const result = await updateUserPassword(
    instituteId,
    userId,
    passwordHash
  );

  if (result.count === 0) {
    throw new AppError("User not found", 404);
  }

  return {
    message: "Password changed successfully. Please log in again.",
  };
};

// Logout
export const logout = () => ({
  message: "Logged out successfully",
});


const PASSWORD_RESET_EXPIRY = 15 * 60 * 1000;

// Forgot password
export const forgotPassword = async (
  instituteSlug: string,
  input: ForgotPasswordInput
) => {
  const institute = await getActiveInstitute(instituteSlug);

  // Check configuration before looking up the account.
  // This avoids different responses for existing and unknown emails.
  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASS ||
    !env.MAIL_FROM ||
    !env.PASSWORD_RESET_URL
  ) {
    throw new AppError(
      "Password reset service is temporarily unavailable",
      503
    );
  }

  const email = input.email.trim().toLowerCase();

  const user = await findUserByEmail(institute.id, email);

  // Return the same response if the account does not exist.
  if (!user) {
    return {
      message:
        "If an account with that email exists, a password reset link has been sent.",
    };
  }

  // Generate a cryptographically secure random token.
  const resetToken = randomBytes(32).toString("hex");

  // Store only the SHA-256 hash in the database.
  const tokenHash = createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + PASSWORD_RESET_EXPIRY
  );

  await createPasswordResetToken(
    user.id,
    tokenHash,
    expiresAt
  );

  // Build the frontend reset URL.
  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set("token", resetToken);
  resetUrl.searchParams.set("institute", institute.slug);

  try {
    await sendEmail({
      to: email,
      subject: "HIMS - Password Reset Request",
      text: [
        "We received a request to reset your HIMS password.",
        "",
        `Use this link to reset your password: ${resetUrl.toString()}`,
        "",
        "This link expires in 15 minutes and can only be used once.",
        "If you did not request this, you can ignore this email.",
      ].join("\n"),
      html: `
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your HIMS password.</p>
        <p>
          <a href="${resetUrl.toString()}">
            Reset your password
          </a>
        </p>
        <p>This link expires in 15 minutes and can only be used once.</p>
        <p>If you did not request this, you can ignore this email.</p>
      `,
    });
  } catch (error) {
    // Do not expose account existence through the API response.
    // Do not log the reset token or reset URL.
    console.error("Password reset email could not be delivered:", error);
  }

  return {
    message:
      "If an account with that email exists, a password reset link has been sent.",
  };
};


// Reset password
export const resetPassword = async (
  instituteSlug: string,
  input: ResetPasswordInput
) => {
  const institute = await getActiveInstitute(instituteSlug);

  // Hash the token received from the user.
  const tokenHash = createHash("sha256")
    .update(input.token)
    .digest("hex");

  const resetToken = await findPasswordResetToken(tokenHash);

  if (
    !resetToken ||
    resetToken.usedAt !== null ||
    resetToken.expiresAt.getTime() <= Date.now()
  ) {
    throw new AppError(
      "Invalid or expired password reset link",
      400
    );
  }

  // Ensure the token belongs to this institute.
  const user = await findUserById(
    institute.id,
    resetToken.userId
  );

  if (!user) {
    throw new AppError(
      "Invalid or expired password reset link",
      400
    );
  }

  const passwordHash = await argon2.hash(input.newPassword);

  // Atomically consume the token and update the password.
  const success = await consumePasswordResetToken(
    tokenHash,
    passwordHash
  );

  if (!success) {
    throw new AppError(
      "Invalid or expired password reset link",
      400
    );
  }

  return {
    message:
      "Password reset successfully. Please log in again.",
  };
};

