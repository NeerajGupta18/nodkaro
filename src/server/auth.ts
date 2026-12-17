import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./db/schema";

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const auth = betterAuth({
  // On Vercel the public address is known, so BETTER_AUTH_URL is optional there.
  baseURL: process.env.BETTER_AUTH_URL || (vercelUrl ? `https://${vercelUrl}` : undefined),
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Passwords are hashed by Better Auth (scrypt); sessions use HTTP-only cookies.
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  // Deleting the account removes all of its data through cascading foreign keys.
  user: { deleteUser: { enabled: true } },
  session: { expiresIn: 60 * 60 * 24 * 7 },
  rateLimit: { enabled: process.env.NODE_ENV === "production", storage: "database", modelName: "rateLimit" },
});
