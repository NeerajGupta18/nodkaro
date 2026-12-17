import type { Database } from "./db";
import { activity } from "./db/schema";

type Tx = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

export const logActivity = (db: Tx, entry: typeof activity.$inferInsert) => db.insert(activity).values(entry);
