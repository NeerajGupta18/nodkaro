import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "../activity";
import { apiKey } from "../db/schema";
import { hashToken, newToken } from "../token";
import { notFound, protectedProcedure, router } from "../trpc";
import { id, text } from "./inputs";

/** Read-only keys that let an AI assistant query this business over MCP. */
export const keyRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.select({ id: apiKey.id, name: apiKey.name, createdAt: apiKey.createdAt }).from(apiKey)
      .where(eq(apiKey.ownerId, ctx.userId)).orderBy(desc(apiKey.createdAt)),
  ),

  create: protectedProcedure.input(z.object({ name: text(60) })).mutation(async ({ ctx, input }) => {
    const key = `nk_${newToken()}`;
    await ctx.db.insert(apiKey).values({ ownerId: ctx.userId, name: input.name, keyHash: hashToken(key) });
    await logActivity(ctx.db, { ownerId: ctx.userId, actor: "contractor", action: "key.created" });
    return { key };
  }),

  revoke: protectedProcedure.input(z.object({ id })).mutation(async ({ ctx, input }) => {
    const [gone] = await ctx.db.delete(apiKey).where(and(eq(apiKey.id, input.id), eq(apiKey.ownerId, ctx.userId))).returning({ id: apiKey.id });
    if (!gone) throw notFound("Key");
    await logActivity(ctx.db, { ownerId: ctx.userId, actor: "contractor", action: "key.revoked" });
    return { ok: true };
  }),
});
