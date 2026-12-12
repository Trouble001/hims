
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { Pool } from "pg";

import { env } from "../config/env.js";

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

// Prisma PostgreSQL adapter
const adapter = new PrismaPg(pool);

// Single Prisma Client instance
export const prisma = new PrismaClient({
  adapter,
});
