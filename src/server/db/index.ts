import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

// `prepare: false` works with pooled connections such as Neon's.
// postgres-js connects lazily, so importing this during a build does not need a live database.
export const sql = globalForDb.sql ?? postgres(process.env.DATABASE_URL ?? "postgres://localhost:5432/nodkaro", { prepare: false, max: 5 });
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

export const db: Database = drizzle(sql, { schema });
