/**
 * Creates an administrator. Run it on the server, by someone with database access:
 *
 *   npm run admin:create -- admin@example.ma "Full Name"
 *
 * The password is asked on the terminal, or read from M3AK_ADMIN_PASSWORD, so that it
 * does not end up in the shell history. An existing citizen is never promoted silently.
 */
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import prisma from "../src/config/database.js";
import { hashPassword } from "../src/modules/auth/password.js";
import { email, newPassword, text } from "../src/utils/schemas.js";

async function readPassword() {
  if (process.env.M3AK_ADMIN_PASSWORD) return process.env.M3AK_ADMIN_PASSWORD;
  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    return await prompt.question("Password (10 characters or more, visible while typing): ");
  } finally {
    prompt.close();
  }
}

try {
  const [emailArg, nameArg] = process.argv.slice(2);
  const parsedEmail = email.safeParse(emailArg);
  const parsedName = text(2, 120).safeParse(nameArg);
  if (!parsedEmail.success || !parsedName.success) {
    throw new Error('Usage: npm run admin:create -- admin@example.ma "Full Name"');
  }
  const password = newPassword.safeParse(await readPassword());
  if (!password.success) throw new Error("The password must have 10 to 128 characters.");
  await prisma.user.create({
    data: {
      email: parsedEmail.data,
      fullName: parsedName.data,
      passwordHash: await hashPassword(password.data),
      role: "ADMIN",
      onboardedAt: new Date(),
    },
  });
  console.log(`Administrator created: ${parsedEmail.data}`);
} catch (error) {
  console.error(error.code === "P2002" ? "An account already uses this email." : error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
