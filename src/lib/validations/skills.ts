import { z } from "zod";

export const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  website_url: z.string().url("Must be a valid URL").optional().or(z.literal("")).nullable(),
  featured: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
});

export type SkillInput = z.infer<typeof skillSchema>;
