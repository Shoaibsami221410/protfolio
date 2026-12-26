"use server";

import { createClient } from "@/lib/supabase/server";
import { projectSchema, type ProjectInput } from "@/lib/validations/projects";
import { revalidatePath } from "next/cache";

export async function createProjectAction(data: ProjectInput) {
  const parsed = projectSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid form data provided." };
  }

  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  
  if (!isAdmin) {
    return { error: "Unauthorized access." };
  }

  // Transform comma-separated strings into arrays
  const formattedData = {
    ...parsed.data,
    technologies: parsed.data.technologies ? parsed.data.technologies.split(',').map(s => s.trim()).filter(Boolean) : [],
    features: parsed.data.features ? parsed.data.features.split(',').map(s => s.trim()).filter(Boolean) : [],
  };

  const { error } = await supabase.from("projects").insert([formattedData]);

  if (error) {
    console.error("Supabase Error:", error);
    if (error.code === '23505') {
      return { error: "A project with this slug already exists." };
    }
    return { error: "Failed to create project." };
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  return { success: true };
}

export async function deleteProjectAction(id: string) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  
  if (!isAdmin) {
    return { error: "Unauthorized access." };
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    return { error: "Failed to delete project." };
  }

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  return { success: true };
}
