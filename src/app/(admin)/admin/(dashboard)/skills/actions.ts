"use server";

import { createClient } from "@/lib/supabase/server";
import { skillSchema, type SkillInput } from "@/lib/validations/skills";
import { revalidatePath } from "next/cache";

export async function createSkillAction(data: SkillInput) {
  const parsed = skillSchema.safeParse(data);
  if (!parsed.success) {
    return { error: "Invalid form data provided." };
  }

  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  
  if (!isAdmin) {
    return { error: "Unauthorized access." };
  }

  const { error } = await supabase.from("skills").insert([parsed.data]);

  if (error) {
    console.error("Supabase Error:", error);
    return { error: "Failed to create skill." };
  }

  revalidatePath("/");
  revalidatePath("/admin/skills");
  return { success: true };
}

export async function deleteSkillAction(id: string) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  
  if (!isAdmin) {
    return { error: "Unauthorized access." };
  }

  const { error } = await supabase.from("skills").delete().eq("id", id);

  if (error) {
    return { error: "Failed to delete skill." };
  }

  revalidatePath("/");
  revalidatePath("/admin/skills");
  return { success: true };
}
