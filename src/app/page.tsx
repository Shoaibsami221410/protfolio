import { Hero } from "@/components/sections/Hero";
import { Experience } from "@/components/sections/Experience";
import { ProjectShowcase } from "@/components/projects/ProjectShowcase";
import { FiberSkills } from "@/components/sections/FiberSkills";
import { Education } from "@/components/sections/Education";
import { Contact } from "@/components/sections/Contact";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  
  // Fetch Projects
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("featured_order", { ascending: true })
    .order("year", { ascending: false });

  // Fetch Skills
  const { data: skills } = await supabase
    .from("skills")
    .select("name, category")
    .eq("status", "published");

  return (
    <>
      <Hero />
      <Experience />
      <FiberSkills skills={skills || []} />
      <ProjectShowcase projects={projects || []} />
      <Education />
      <Contact />
    </>
  );
}
