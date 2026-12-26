import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Edit, Trash2 } from "lucide-react";
import { deleteSkillAction } from "./actions";

export default async function AdminSkillsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // Fetch all skills, ordered by category and name
  const { data: skills } = await supabase
    .from("skills")
    .select("*")
    .order("category")
    .order("name");

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Skills Manager</h1>
          <p className="text-muted">Manage your technical stack and capabilities.</p>
        </div>
        
        <Link 
          href="/admin/skills/new"
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white transition-colors shadow-[0_0_15px_rgba(168,85,247,0.4)] text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Skill
        </Link>
      </div>

      <div className="bg-card border border-white/5 rounded-xl overflow-hidden">
        {skills && skills.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted uppercase bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {skills.map((skill) => (
                  <tr key={skill.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white flex items-center gap-2">
                        {skill.name}
                        {skill.featured && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-primary/20 text-primary border border-primary/30 uppercase tracking-wider font-bold">
                            Featured
                          </span>
                        )}
                      </div>
                      {skill.description && (
                        <div className="text-xs text-muted mt-1 truncate max-w-xs">{skill.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted/80">{skill.category}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        skill.status === 'published' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/20' 
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      }`}>
                        {skill.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        <Link 
                          href={`/admin/skills/${skill.id}`}
                          className="text-muted hover:text-white transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        {/* Note: In a production app, use a client component with a confirmation modal for deletion */}
                        <form action={async () => {
                          "use server";
                          await deleteSkillAction(skill.id);
                        }}>
                          <button 
                            type="submit"
                            className="text-red-400/70 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Plus className="w-6 h-6 text-muted" />
            </div>
            <h3 className="text-lg font-medium text-white mb-1">No skills added yet</h3>
            <p className="text-sm text-muted max-w-sm mb-6">
              Start building your technical stack by adding your first skill.
            </p>
            <Link 
              href="/admin/skills/new"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium"
            >
              Add Your First Skill
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
