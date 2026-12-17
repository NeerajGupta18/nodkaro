import { desc, eq } from "drizzle-orm";
import { activity } from "../db/schema";
import { protectedProcedure, router } from "../trpc";
import { approvalRouter } from "./approval";
import { changeRouter } from "./change";
import { projectRouter } from "./project";
import { rateRouter } from "./rate";

export const appRouter = router({
  project: projectRouter,
  rate: rateRouter,
  change: changeRouter,
  approval: approvalRouter,
  activity: protectedProcedure.query(({ ctx }) =>
    ctx.db.select().from(activity).where(eq(activity.ownerId, ctx.userId)).orderBy(desc(activity.createdAt)).limit(100),
  ),
});

export type AppRouter = typeof appRouter;
