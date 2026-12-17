import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { rateItem } from "../db/schema";
import { notFound, protectedProcedure, router } from "../trpc";
import { id, paiseInput, text } from "./inputs";

const fields = z.object({ name: text(120), unit: text(20), ratePaise: paiseInput });

export const rateRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.select().from(rateItem).where(eq(rateItem.ownerId, ctx.userId)).orderBy(asc(rateItem.name)),
  ),

  create: protectedProcedure.input(fields).mutation(async ({ ctx, input }) => {
    const [created] = await ctx.db.insert(rateItem).values({ ...input, ownerId: ctx.userId }).returning();
    return created!;
  }),

  update: protectedProcedure.input(fields.extend({ id })).mutation(async ({ ctx, input: { id: rateId, ...values } }) => {
    const [updated] = await ctx.db.update(rateItem).set(values)
      .where(and(eq(rateItem.id, rateId), eq(rateItem.ownerId, ctx.userId))).returning();
    if (!updated) throw notFound("Rate");
    return updated;
  }),

  delete: protectedProcedure.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const [deleted] = await ctx.db.delete(rateItem)
      .where(and(eq(rateItem.id, input.id), eq(rateItem.ownerId, ctx.userId))).returning({ id: rateItem.id });
    if (!deleted) throw notFound("Rate");
    return { ok: true };
  }),
});
