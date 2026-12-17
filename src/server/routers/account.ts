import { asc, count, eq, inArray } from "drizzle-orm";
import { lineAmountPaise } from "../../lib/money";
import { logActivity } from "../activity";
import { activity, changeItem, changeOrder, project, rateItem, user } from "../db/schema";
import { conflict, protectedProcedure, router } from "../trpc";

const sampleRates = [
  { name: "Power point with wiring", unit: "nos", ratePaise: 85_000 },
  { name: "Vitrified floor tiling", unit: "sq ft", ratePaise: 12_000 },
  { name: "Gypsum false ceiling", unit: "sq ft", ratePaise: 9_500 },
  { name: "Wall painting, two coats", unit: "sq ft", ratePaise: 2_800 },
  { name: "Brick partition wall", unit: "sq ft", ratePaise: 16_000 },
];

export const accountRouter = router({
  /** Everything stored about this business, without password, session or token hashes. */
  export: protectedProcedure.query(async ({ ctx }) => {
    const mine = ctx.userId;
    const [business] = await ctx.db.select({ name: user.name, email: user.email, createdAt: user.createdAt }).from(user).where(eq(user.id, mine));
    const orders = await ctx.db.select().from(changeOrder).where(eq(changeOrder.ownerId, mine)).orderBy(asc(changeOrder.createdAt));
    const items = orders.length ? await ctx.db.select().from(changeItem).where(inArray(changeItem.changeOrderId, orders.map((o) => o.id))) : [];
    return {
      business,
      projects: await ctx.db.select().from(project).where(eq(project.ownerId, mine)),
      rates: await ctx.db.select().from(rateItem).where(eq(rateItem.ownerId, mine)),
      changes: orders.map(({ tokenHash: _, ...o }) => ({ ...o, items: items.filter((i) => i.changeOrderId === o.id) })),
      activity: await ctx.db.select().from(activity).where(eq(activity.ownerId, mine)),
    };
  }),

  /** Demo content for an empty account, so the app can be tried quickly. */
  loadSample: protectedProcedure.mutation(({ ctx }) =>
    ctx.db.transaction(async (tx) => {
      // Lock the account row so a double click cannot add the sample twice.
      await tx.select({ id: user.id }).from(user).where(eq(user.id, ctx.userId)).for("update");
      const [existing] = await tx.select({ n: count() }).from(project).where(eq(project.ownerId, ctx.userId));
      if (existing!.n) throw conflict("Sample data can only be added to an empty account");
      await tx.insert(rateItem).values(sampleRates.map((r) => ({ ...r, ownerId: ctx.userId })));
      const [p] = await tx.insert(project).values({ ownerId: ctx.userId, name: "Sample: 2BHK interior", clientName: "Sample client", contractPaise: 65_000_000 }).returning();
      const [c] = await tx.insert(changeOrder).values({ ownerId: ctx.userId, projectId: p!.id, number: 1, title: "Extra power points in bedroom", originalMessage: "Bedroom mein do extra power points chahiye" }).returning();
      await tx.insert(changeItem).values({ changeOrderId: c!.id, position: 0, description: sampleRates[0]!.name, unit: "nos", quantity: 2, ratePaise: 85_000, amountPaise: lineAmountPaise(2, 85_000) });
      await logActivity(tx, { ownerId: ctx.userId, projectId: p!.id, actor: "contractor", action: "sample.loaded" });
      return { ok: true };
    }),
  ),
});
