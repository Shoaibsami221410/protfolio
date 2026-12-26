import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  short_description: z.string().min(1, "Short description is required"),
  description: z.string().optional().nullable(),
  problem: z.string().optional().nullable(),
  solution: z.string().optional().nullable(),
  architecture: z.string().optional().nullable(),
  features: z.string().optional().nullable(), 
  challenges: z.string().optional().nullable(),
  results: z.string().optional().nullable(),
  technologies: z.string().optional().nullable(),
  category: z.string().min(1, "Category is required"),
  year: z.string().min(1, "Year is required"),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  github_url: z.string().url("Must be a valid URL").optional().or(z.literal("")).nullable(),
  live_url: z.string().url("Must be a valid URL").optional().or(z.literal("")).nullable(),
});

export type ProjectInput = z.infer<typeof projectSchema>;
