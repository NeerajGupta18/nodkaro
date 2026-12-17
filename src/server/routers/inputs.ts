import { z } from "zod";

export const id = z.uuid();
export const text = (max: number) => z.string().trim().min(1).max(max);
/** Whole paise, capped at ₹10 crore per value. */
export const paiseInput = z.number().int().min(0).max(1_000_000_000);
export const itemInput = z.object({
  description: text(200),
  unit: text(20),
  quantity: z.number().positive().max(100_000).multipleOf(0.001),
  ratePaise: paiseInput,
});
