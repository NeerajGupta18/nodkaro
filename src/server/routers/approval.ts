import { and, asc, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "../activity";
import { changeItem, changeOrder, project, user } from "../db/schema";
import { hashToken } from "../token";
import { conflict, notFound, publicProcedure, router } from "../trpc";
import { text } from "./inputs";

const token = z.string().min(20).max(100);

/** What a client can do with the private link, without an account. */
export const approvalRouter = router({
  view: publicProcedure.input(z.object({ token })).query(async ({ ctx, input }) => {
    const [found] = await ctx.db
      .select({
        id: changeOrder.id, number: changeOrder.number, title: changeOrder.title, status: changeOrder.status,
        expiresAt: changeOrder.tokenExpiresAt, decidedAt: changeOrder.decidedAt, decidedByName: changeOrder.decidedByName,
        projectName: project.name, clientName: project.clientName, contractorName: user.name,
      })
      .from(changeOrder)
      .innerJoin(project, eq(changeOrder.projectId, project.id))
      .innerJoin(user, eq(changeOrder.ownerId, user.id))
      .where(eq(changeOrder.tokenHash, hashToken(input.token)));
    // An expired link shows nothing, unless it records a decision already made.
    if (!found || (found.status === "sent" && (!found.expiresAt || found.expiresAt < new Date()))) {
      throw notFound("Approval link");
    }
    const { id: changeOrderId, ...safe } = found;
    const items = await ctx.db
      .select({ description: changeItem.description, unit: changeItem.unit, quantity: changeItem.quantity, ratePaise: changeItem.ratePaise, amountPaise: changeItem.amountPaise })
      .from(changeItem).where(eq(changeItem.changeOrderId, changeOrderId)).orderBy(asc(changeItem.position));
    return { ...safe, items, totalPaise: items.reduce((sum, i) => sum + i.amountPaise, 0) };
  }),

  decide: publicProcedure
    .input(z.object({ token, decision: z.enum(["approved", "rejected"]), name: text(120), note: z.string().trim().max(500).optional() }))
    .mutation(({ ctx, input }) =>
      ctx.db.transaction(async (tx) => {
        // One conditional update, so a link can be answered only once.
        const [decided] = await tx.update(changeOrder)
          .set({ status: input.decision, decidedAt: new Date(), decidedByName: input.name, clientNote: input.note })
          .where(and(
            eq(changeOrder.tokenHash, hashToken(input.token)),
            eq(changeOrder.status, "sent"),
            gt(changeOrder.tokenExpiresAt, new Date()),
          ))
          .returning({ id: changeOrder.id, ownerId: changeOrder.ownerId, projectId: changeOrder.projectId });
        if (!decided) throw conflict("This link has expired or was already answered");
        await logActivity(tx, {
          ownerId: decided.ownerId, projectId: decided.projectId, changeOrderId: decided.id,
          actor: "client", action: `change.${input.decision}`, detail: { name: input.name },
        });
        return { status: input.decision };
      }),
    ),
});
