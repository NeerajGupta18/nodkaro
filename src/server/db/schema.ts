import { bigint, boolean, index, integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());
/** Money is stored as whole paise so totals never suffer rounding drift. */
const paise = (name: string) => bigint(name, { mode: "number" });

/* ---------- Authentication (tables used by Better Auth) ---------- */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/* ---------- Business data. Every row carries ownerId. ---------- */
const ownerId = () => text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" });

export const project = pgTable("project", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: ownerId(),
  name: text("name").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  contractPaise: paise("contract_paise").notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index("project_owner_idx").on(t.ownerId)]);

export const rateItem = pgTable("rate_item", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: ownerId(),
  name: text("name").notNull(),
  unit: text("unit").notNull(),
  ratePaise: paise("rate_paise").notNull(),
  createdAt: createdAt(),
}, (t) => [index("rate_item_owner_idx").on(t.ownerId)]);

export const changeStatus = pgEnum("change_status", ["draft", "sent", "approved", "rejected"]);

export const changeOrder = pgTable("change_order", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: ownerId(),
  projectId: uuid("project_id").notNull().references(() => project.id, { onDelete: "cascade" }),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  originalMessage: text("original_message"),
  status: changeStatus("status").notNull().default("draft"),
  /** Only a hash of the approval link token is stored. */
  tokenHash: text("token_hash").unique(),
  tokenExpiresAt: timestamp("token_expires_at", { withTimezone: true }),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  decidedByName: text("decided_by_name"),
  clientNote: text("client_note"),
  createdAt: createdAt(),
}, (t) => [index("change_order_owner_idx").on(t.ownerId), index("change_order_project_idx").on(t.projectId)]);

export const changeItem = pgTable("change_item", {
  id: uuid("id").primaryKey().defaultRandom(),
  changeOrderId: uuid("change_order_id").notNull().references(() => changeOrder.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  description: text("description").notNull(),
  unit: text("unit").notNull(),
  quantity: numeric("quantity", { precision: 12, scale: 3, mode: "number" }).notNull(),
  ratePaise: paise("rate_paise").notNull(),
  amountPaise: paise("amount_paise").notNull(),
}, (t) => [index("change_item_order_idx").on(t.changeOrderId)]);

export const activity = pgTable("activity", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: ownerId(),
  changeOrderId: uuid("change_order_id"),
  projectId: uuid("project_id"),
  actor: text("actor", { enum: ["contractor", "client"] }).notNull(),
  action: text("action").notNull(),
  detail: jsonb("detail").$type<Record<string, string | number>>(),
  createdAt: createdAt(),
}, (t) => [index("activity_owner_idx").on(t.ownerId, t.createdAt)]);

export const apiKey = pgTable("api_key", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: ownerId(),
  name: text("name").notNull(),
  keyHash: text("key_hash").notNull().unique(),
  createdAt: createdAt(),
});

/** Counters for Better Auth's login rate limit, shared by all server instances. */
export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
