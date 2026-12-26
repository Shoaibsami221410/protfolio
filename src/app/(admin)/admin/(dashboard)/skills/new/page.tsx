import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { SkillForm } from "@/components/admin/skills/SkillForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewSkillPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <Link href="/admin/skills" className="inline-flex items-center gap-2 text-sm text-muted hover:text-white mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Skills
        </Link>
        <h1 className="text-3xl font-bold text-white mb-2">Add New Skill</h1>
        <p className="text-muted">Create a new technical skill to display on your portfolio.</p>
      </div>

      <SkillForm />
    </div>
  );
}
