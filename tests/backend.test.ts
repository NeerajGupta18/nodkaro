import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, sql } from "../src/server/db";
import { changeOrder, user } from "../src/server/db/schema";
import { appRouter } from "../src/server/routers";
import { createCallerFactory } from "../src/server/trpc";

const caller = createCallerFactory(appRouter);
const as = (userId: string | null) => caller({ db, userId });
const item = { description: "Extra power point", unit: "nos", quantity: 2, ratePaise: 85_000 };

let projectId = "";
let changeId = "";
let token = "";

beforeAll(async () => {
  if (!/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL ?? "")) throw new Error("Tests erase data: use a local database");
  await migrate(db, { migrationsFolder: "./drizzle" });
  await sql`truncate "user" cascade`;
  await db.insert(user).values([
    { id: "a", name: "Asha Interiors", email: "a@example.test" },
    { id: "b", name: "Other Builder", email: "b@example.test" },
  ]);
});
afterAll(() => sql.end());

describe("NodKaro backend", () => {
  it("rejects visitors who are not signed in", async () => {
    await expect(as(null).project.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("creates a project and a draft change with a correct total", async () => {
    projectId = (await as("a").project.create({ name: "Flat 402", clientName: "Mr. Rao", contractPaise: 50_000_000 })).id;
    changeId = (await as("a").change.create({ projectId, title: "Two more power points", items: [item] })).id;
    expect((await as("a").change.get({ id: changeId })).totalPaise).toBe(170_000);
  });

  it("keeps each business's data private", async () => {
    await expect(as("b").project.get({ id: projectId })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(as("b").change.get({ id: changeId })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(as("b").change.send({ id: changeId })).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(as("b").change.create({ projectId, title: "x", items: [item] })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await as("b").activity()).toHaveLength(0);
  });

  it("stores only a hash of the approval token and locks the sent change", async () => {
    token = (await as("a").change.send({ id: changeId })).token;
    const [row] = await db.select().from(changeOrder).where(eq(changeOrder.id, changeId));
    expect(row!.tokenHash).not.toBe(token);
    await expect(as("a").change.update({ id: changeId, title: "Changed", items: [item] })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("lets the client approve exactly once", async () => {
    expect((await as(null).approval.view({ token })).totalPaise).toBe(170_000);
    await as(null).approval.decide({ token, decision: "approved", name: "Mr. Rao" });
    await expect(as(null).approval.decide({ token, decision: "rejected", name: "Mr. Rao" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect((await as("a").project.get({ id: projectId })).revisedTotalPaise).toBe(50_170_000);
    const [listed] = await as("a").project.list();
    expect(listed).toMatchObject({ changeCount: 1, pendingCount: 0, approvedExtraPaise: 170_000 });
    expect((await as("a").change.list({ projectId }))[0]!.totalPaise).toBe(170_000);
    await expect(as("a").project.delete({ id: projectId })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("refuses expired links", async () => {
    const { id } = await as("a").change.create({ projectId, title: "Tile change", items: [item] });
    const sent = await as("a").change.send({ id });
    await db.update(changeOrder).set({ tokenExpiresAt: new Date(Date.now() - 1000) }).where(eq(changeOrder.id, id));
    await expect(as(null).approval.view({ token: sent.token })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(as(null).approval.decide({ token: sent.token, decision: "approved", name: "Mr. Rao" })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("records the activity history", async () => {
    const actions = (await as("a").activity()).map((a) => a.action);
    expect(actions).toEqual(expect.arrayContaining(["project.created", "change.created", "change.sent", "change.approved"]));
  });
});
