import { z } from "zod";

export const responseSchema = z.object({
  name: z.string().trim().min(1).max(80),
  answer: z.string().trim().min(1).max(1000),
  website: z.string().optional(),
});
