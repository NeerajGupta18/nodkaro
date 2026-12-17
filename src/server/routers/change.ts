import { and, asc, desc, eq, inArray, max, sql } from "drizzle-orm";
import { z } from "zod";
import { lineAmountPaise } from "../../lib/money";
import { logActivity } from "../activity";
import { changeItem, changeOrder, project } from "../db/schema";
import { hashToken, newToken } from "../token";
import { conflict, notFound, protectedProcedure, router } from "../trpc";
import { id, itemInput, text } from "./inputs";

export const LINK_DAYS = 7;

const content = z.object({
  title: text(150),
  originalMessage: z.string().trim().max(2000).optional(),
  items: z.array(itemInput).min(1).max(50),
});

const rows = (changeOrderId: string, items: z.infer<typeof itemInput>[]) =>
  items.map((item, position) => ({
    ...item, changeOrderId, position, amountPaise: lineAmountPaise(item.quantity, item.ratePaise),
  }));

// The token hash never leaves the server.
const publicColumns = {
  id: changeOrder.id, projectId: changeOrder.projectId, number: changeOrder.number, title: changeOrder.title,
  originalMessage: changeOrder.originalMessage, status: changeOrder.status, sentAt: changeOrder.sentAt,
  tokenExpiresAt: changeOrder.tokenExpiresAt, decidedAt: changeOrder.decidedAt,
  decidedByName: changeOrder.decidedByName, clientNote: changeOrder.clientNote, createdAt: changeOrder.createdAt,
};

export const changeRouter = router({
  list: protectedProcedure.input(z.object({ projectId: id })).query(({ ctx, input }) =>
    ctx.db.select({ ...publicColumns, totalPaise: sql<number>`coalesce(sum(${changeItem.amountPaise}), 0)`.mapWith(Number) })
      .from(changeOrder).leftJoin(changeItem, eq(changeItem.changeOrderId, changeOrder.id))
      .where(and(eq(changeOrder.projectId, input.projectId), eq(changeOrder.ownerId, ctx.userId)))
      .groupBy(changeOrder.id).orderBy(desc(changeOrder.number)),
  ),

  get: protectedProcedure.input(z.object({ id })).query(async ({ ctx, input }) => {
    const [found] = await ctx.db.select(publicColumns).from(changeOrder)
      .where(and(eq(changeOrder.id, input.id), eq(changeOrder.ownerId, ctx.userId)));
    if (!found) throw notFound("Change order");
    const items = await ctx.db.select().from(changeItem)
      .where(eq(changeItem.changeOrderId, found.id)).orderBy(asc(changeItem.position));
    return { ...found, items, totalPaise: items.reduce((sum, i) => sum + i.amountPaise, 0) };
  }),

  create: protectedProcedure.input(content.extend({ projectId: id })).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      // Locking the project row stops two requests taking the same change number.
      const [owned] = await tx.select({ id: project.id }).from(project)
        .where(and(eq(project.id, input.projectId), eq(project.ownerId, ctx.userId))).for("update");
      if (!owned) throw notFound("Project");
      const [last] = await tx.select({ n: max(changeOrder.number) }).from(changeOrder)
        .where(eq(changeOrder.projectId, owned.id));
      const [created] = await tx.insert(changeOrder).values({
        ownerId: ctx.userId, projectId: owned.id, number: (last?.n ?? 0) + 1,
        title: input.title, originalMessage: input.originalMessage,
      }).returning({ id: changeOrder.id });
      await tx.insert(changeItem).values(rows(created!.id, input.items));
      await logActivity(tx, { ownerId: ctx.userId, projectId: owned.id, changeOrderId: created!.id, actor: "contractor", action: "change.created" });
      return { id: created!.id };
    }),
  ),

  /** Only drafts are editable: what a client was asked to approve must not change underneath them. */
  update: protectedProcedure.input(content.extend({ id })).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const [updated] = await tx.update(changeOrder)
        .set({ title: input.title, originalMessage: input.originalMessage })
        .where(and(eq(changeOrder.id, input.id), eq(changeOrder.ownerId, ctx.userId), eq(changeOrder.status, "draft")))
        .returning({ id: changeOrder.id, projectId: changeOrder.projectId });
      if (!updated) throw conflict("Only your own draft changes can be edited");
      await tx.delete(changeItem).where(eq(changeItem.changeOrderId, updated.id));
      await tx.insert(changeItem).values(rows(updated.id, input.items));
      await logActivity(tx, { ownerId: ctx.userId, projectId: updated.projectId, changeOrderId: updated.id, actor: "contractor", action: "change.updated" });
      return { id: updated.id };
    }),
  ),

  /** Creates the client link. Sending again replaces the old link. The token is returned only here. */
  send: protectedProcedure.input(z.object({ id })).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const token = newToken();
      const expiresAt = new Date(Date.now() + LINK_DAYS * 86_400_000);
      const [sent] = await tx.update(changeOrder)
        .set({ status: "sent", tokenHash: hashToken(token), tokenExpiresAt: expiresAt, sentAt: new Date() })
        .where(and(eq(changeOrder.id, input.id), eq(changeOrder.ownerId, ctx.userId), inArray(changeOrder.status, ["draft", "sent"])))
        .returning({ id: changeOrder.id, projectId: changeOrder.projectId });
      if (!sent) throw conflict("This change cannot be sent");
      await logActivity(tx, { ownerId: ctx.userId, projectId: sent.projectId, changeOrderId: sent.id, actor: "contractor", action: "change.sent" });
      return { token, expiresAt };
    }),
  ),

  /** Withdraws the link and returns the change to draft. */
  withdraw: protectedProcedure.input(z.object({ id })).mutation(({ ctx, input }) =>
    ctx.db.transaction(async (tx) => {
      const [back] = await tx.update(changeOrder)
        .set({ status: "draft", tokenHash: null, tokenExpiresAt: null, sentAt: null })
        .where(and(eq(changeOrder.id, input.id), eq(changeOrder.ownerId, ctx.userId), eq(changeOrder.status, "sent")))
        .returning({ id: changeOrder.id, projectId: changeOrder.projectId });
      if (!back) throw conflict("Only a change awaiting approval can be withdrawn");
      await logActivity(tx, { ownerId: ctx.userId, projectId: back.projectId, changeOrderId: back.id, actor: "contractor", action: "change.withdrawn" });
      return { ok: true };
    }),
  ),
});
