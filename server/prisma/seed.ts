import "dotenv/config";
import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { env } from "../src/config/env.js";

const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

const seedAdmin = async () => {
  console.log("Starting HIMS admin seed...");

  const institute = await prisma.institute.findUnique({
    where: {
      slug: env.HIMS_INSTITUTE_SLUG,
    },
    select: {
      id: true,
      name: true,
      isActive: true,
    },
  });

  if (!institute || !institute.isActive) {
    throw new Error(
      "Institute not found or inactive. Check HIMS_INSTITUTE_SLUG."
    );
  }

  const email = env.HIMS_ADMIN_EMAIL.trim().toLowerCase();
  const phone = env.HIMS_ADMIN_PHONE.trim();

  const existingEmail = await prisma.user.findUnique({
    where: {
      instituteId_email: {
        instituteId: institute.id,
        email,
      },
    },
  });

  const existingPhone = await prisma.user.findUnique({
    where: {
      instituteId_phone: {
        instituteId: institute.id,
        phone,
      },
    },
  });

  
const firstName = "Praanesh";
const lastName = "Chaturvedi";

if (existingEmail || existingPhone) {
  // Both credentials must belong to the same existing admin.
  if (
    !existingEmail ||
    !existingPhone ||
    existingEmail.id !== existingPhone.id ||
    existingEmail.role !== "ADMIN" ||
    existingEmail.status !== "ACTIVE"
  ) {
    throw new Error(
      "An account with this admin email or phone already exists, but it does not match the expected admin account."
    );
  }

  // Create or update the existing admin profile.
  const admin = await prisma.user.update({
    where: {
      id: existingEmail.id,
    },
    data: {
      adminProfile: {
        upsert: {
          create: {
            firstName,
            lastName,
          },
          update: {
            firstName,
            lastName,
          },
        },
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      adminProfile: true,
    },
  });

  console.log("Existing admin profile created or updated.");
  console.log({
    institute: institute.name,
    admin,
  });

  return;
}

const passwordHash = await argon2.hash(
  env.HIMS_ADMIN_PASSWORD
);

const admin = await prisma.user.create({
  data: {
    instituteId: institute.id,
    email,
    phone,
    passwordHash,
    role: "ADMIN",
    status: "ACTIVE",
    adminProfile: {
      create: {
        firstName,
        lastName,
      },
    },
  },
  select: {
    id: true,
    email: true,
    role: true,
    status: true,
    adminProfile: true,
  },
});

console.log("Initial admin created successfully.");
console.log({
  institute: institute.name,
  admin,
});
};

try {
  await seedAdmin();
} catch (error) {
  console.error("Admin seed failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
  await pool.end();
}
