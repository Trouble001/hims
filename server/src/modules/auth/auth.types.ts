
import type {
  UserRole,
  AccountStatus,
} from "../../generated/prisma/client.js";

// JWT payload
export interface AuthTokenPayload {
  userId: string;
  instituteId: string;
  role: UserRole;
  tokenVersion: number;
}

// Authenticated user attached to Express request
export interface AuthenticatedUser {
  id: string;
  instituteId: string;
  role: UserRole;
  status: AccountStatus;
  tokenVersion: number;
}

// Authentication response
export interface AuthResponse {
  user: {
    id: string;
    instituteId: string;
    role: UserRole;
    status: AccountStatus;
    email: string | null;
    phone: string;
    studentId: string | null;
  };
}

// Institute context resolved from the route slug
export interface InstituteContext {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}