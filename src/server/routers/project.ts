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
  /** Projects with change counts and amounts by status, for the dashboard. */
  list: protectedProcedure.query(async ({ ctx }) => {
    const projects = await ctx.db.select().from(project).where(eq(project.ownerId, ctx.userId)).orderBy(desc(project.createdAt));
    const stats = await ctx.db
      .select({
        projectId: changeOrder.projectId, status: changeOrder.status,
        changes: sql<number>`count(distinct ${changeOrder.id})`.mapWith(Number),
        amount: sql<number>`coalesce(sum(${changeItem.amountPaise}), 0)`.mapWith(Number),
      })
      .from(changeOrder).leftJoin(changeItem, eq(changeItem.changeOrderId, changeOrder.id))
      .where(eq(changeOrder.ownerId, ctx.userId)).groupBy(changeOrder.projectId, changeOrder.status);
    return projects.map((p) => {
      const of = (status: string) => stats.find((s) => s.projectId === p.id && s.status === status);
      return {
        ...p,
        changeCount: stats.filter((s) => s.projectId === p.id).reduce((n, s) => n + s.changes, 0),
        pendingCount: of("sent")?.changes ?? 0,
        pendingPaise: of("sent")?.amount ?? 0,
        approvedExtraPaise: of("approved")?.amount ?? 0,
      };
    });
  }),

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
