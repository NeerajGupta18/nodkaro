import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Passwords are hashed by Better Auth (scrypt); sessions use HTTP-only cookies.
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  // Deleting the account removes all of its data through cascading foreign keys.
  user: { deleteUser: { enabled: true } },
  session: { expiresIn: 60 * 60 * 24 * 7 },
  rateLimit: { enabled: process.env.NODE_ENV === "production" },
});
