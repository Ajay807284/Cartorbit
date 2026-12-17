import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";
import { registerSchema } from "../src/lib/validators";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.ADMIN_NAME?.trim() || "Cartorbit Administrator";
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.");
  }

  const parsed = registerSchema.parse({
    firstName: name,
    email,
    password,
    confirmPassword: password,
    acceptTerms: true,
  });
  const existing = await prisma.user.findUnique({
    where: { email: parsed.email },
    select: { id: true, email: true, role: true },
  });

  if (existing) {
    if (existing.role !== UserRole.ADMIN) {
      if (process.env.ADMIN_ALLOW_PROMOTE !== "true") {
        throw new Error(
          `Account ${parsed.email} already exists with role ${existing.role}. Refusing implicit privilege escalation without ADMIN_ALLOW_PROMOTE=true.`
        );
      }
      await prisma.user.update({
        where: { id: existing.id },
        data: { role: UserRole.ADMIN, name: parsed.firstName, firstName: parsed.firstName },
      });
      console.log(`Promoted existing account to ADMIN: ${existing.email} (id: ${existing.id})`);
      return;
    }

    if (process.env.ADMIN_ROTATE_PASSWORD === "true") {
      const passwordHash = await bcrypt.hash(parsed.password, 12);
      await prisma.user.update({
        where: { id: existing.id },
        data: { passwordHash, name: parsed.firstName, firstName: parsed.firstName },
      });
      console.log(`Rotated password for existing ADMIN: ${existing.email} (id: ${existing.id})`);
      return;
    }

    console.log(
      `ADMIN account ${existing.email} already exists (id: ${existing.id}). Skipping overwrite on repeat run.`
    );
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.password, 12);
  const admin = await prisma.user.create({
    data: {
      name: parsed.firstName,
      firstName: parsed.firstName,
      email: parsed.email,
      passwordHash,
      role: UserRole.ADMIN,
      preferredTheme: "dark",
    },
    select: { id: true, email: true, role: true },
  });

  console.log(
    `Provisioned ADMIN account: ${admin.email} (id: ${admin.id}). Unset ADMIN_EMAIL and ADMIN_PASSWORD immediately.`
  );
}

main()
  .catch((err) => {
    console.error("Admin bootstrap failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
