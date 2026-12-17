import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "../activity";
import { changeItem, changeOrder, project } from "../db/schema";
import { conflict, notFound, protectedProcedure, router } from "../trpc";
import { id, paiseInput, text } from "./inputs";

const fields = z.object({
  name: text(120),
  clientName: text(120),
  clientPhone: z.string().trim().max(20).optional(),
  contractPaise: paiseInput.default(0),
});

export const projectRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.select().from(project).where(eq(project.ownerId, ctx.userId)).orderBy(desc(project.createdAt)),
  ),

  get: protectedProcedure.input(z.object({ id })).query(async ({ ctx, input }) => {
    const [found] = await ctx.db.select().from(project)
      .where(and(eq(project.id, input.id), eq(project.ownerId, ctx.userId)));
    if (!found) throw notFound("Project");
    const [totals] = await ctx.db
      .select({ approved: sql<string>`coalesce(sum(${changeItem.amountPaise}), 0)` })
      .from(changeItem)
      .innerJoin(changeOrder, eq(changeItem.changeOrderId, changeOrder.id))
      .where(and(eq(changeOrder.projectId, found.id), eq(changeOrder.status, "approved")));
    const approvedExtraPaise = Number(totals?.approved ?? 0);
    return { ...found, approvedExtraPaise, revisedTotalPaise: found.contractPaise + approvedExtraPaise };
  }),

  create: protectedProcedure.input(fields).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const [created] = await tx.insert(project).values({ ...input, ownerId: ctx.userId }).returning();
      await logActivity(tx, { ownerId: ctx.userId, projectId: created!.id, actor: "contractor", action: "project.created" });
      return created!;
    }),
  ),

  delete: protectedProcedure.input(z.object({ id })).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const [found] = await tx.select({ id: project.id }).from(project)
        .where(and(eq(project.id, input.id), eq(project.ownerId, ctx.userId))).for("update");
      if (!found) throw notFound("Project");
      // A client's decision is a record both sides rely on, so it cannot be removed casually.
      const decided = await tx.select({ id: changeOrder.id }).from(changeOrder)
        .where(and(eq(changeOrder.projectId, found.id), inArray(changeOrder.status, ["approved", "rejected"]))).limit(1);
      if (decided.length) throw conflict("This project has client decisions and cannot be deleted");
      await tx.delete(project).where(eq(project.id, found.id));
      await logActivity(tx, { ownerId: ctx.userId, projectId: found.id, actor: "contractor", action: "project.deleted" });
      return { ok: true };
    }),
  ),
});
