import { createClient } from "@/lib/supabase/server";
import { ProjectsClient } from "./ProjectsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | Shoaib Sami",
  description: "A showcase of my recent work, side projects, and experiments.",
};

export default async function ProjectsPage() {
  const supabase = await createClient();
  
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("year", { ascending: false })
    .order("featured_order", { ascending: true });

  return <ProjectsClient projects={projects || []} />;
}
