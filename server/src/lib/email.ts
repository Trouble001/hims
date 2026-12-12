import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { AppError } from "../errors/app-error.js";

const isEmailConfigured = Boolean(
  env.SMTP_HOST &&
  env.SMTP_USER &&
  env.SMTP_PASS &&
  env.MAIL_FROM
);

const transporter = isEmailConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    })
  : null;

// Send an email.
export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<void> => {
  if (!transporter || !env.MAIL_FROM) {
    throw new AppError(
      "Email service is not configured",
      503
    );
  }

  try {
    await transporter.sendMail({
      from: env.MAIL_FROM,
      to,
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error("Email delivery failed:", error);

    throw new AppError(
      "Unable to send email. Please try again later.",
      503
    );
  }
};
