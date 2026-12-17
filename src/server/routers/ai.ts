import { TRPCError } from "@trpc/server";
import { and, asc, count, eq, gt } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "../activity";
import { draftFromMessage } from "../ai";
import { activity, rateItem } from "../db/schema";
import { protectedProcedure, router } from "../trpc";

export const AI_PER_HOUR = 30;

export const aiRouter = router({
  draft: protectedProcedure
    .input(z.object({ message: z.string().trim().min(3).max(2000) }))
    .mutation(async ({ ctx, input }) => {
      // Counted in the database so the limit also holds across serverless instances.
      const [used] = await ctx.db.select({ n: count() }).from(activity).where(and(
        eq(activity.ownerId, ctx.userId), eq(activity.action, "ai.drafted"), gt(activity.createdAt, new Date(Date.now() - 3_600_000)),
      ));
      if (used!.n >= AI_PER_HOUR) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "AI limit reached. Try again in an hour or add lines by hand." });
      await logActivity(ctx.db, { ownerId: ctx.userId, actor: "contractor", action: "ai.drafted" });
      const rates = await ctx.db.select().from(rateItem).where(eq(rateItem.ownerId, ctx.userId)).orderBy(asc(rateItem.name)).limit(200);
      try {
        return await draftFromMessage(input.message, rates);
      } catch (error) {
        console.error("AI draft failed:", error instanceof Error ? error.message : error);
        throw new TRPCError({ code: "BAD_GATEWAY", message: "AI drafting is unavailable right now. Add the lines by hand." });
      }
    }),
});
