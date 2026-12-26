"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { skillSchema, type SkillInput } from "@/lib/validations/skills";
import { createSkillAction } from "@/app/(admin)/admin/(dashboard)/skills/actions";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";

export function SkillForm() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillInput>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      name: "",
      category: "Frontend",
      featured: false,
      status: "published",
    },
  });

  const onSubmit = (data: SkillInput) => {
    startTransition(async () => {
      const result = await createSkillAction(data);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Skill created successfully.");
        router.push("/admin/skills");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-12">
      <div className="sticky -top-4 md:-top-8 z-20 flex items-center justify-between p-4 -mx-4 md:-mx-8 mb-8 bg-[#0a0510]/95 backdrop-blur-md border-b border-white/10 shadow-xl">
        <h2 className="text-lg font-medium text-white">Add New Skill</h2>
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white font-medium rounded-lg transition-colors shadow-[0_0_15px_rgba(168,85,247,0.4)]"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Skill
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <div className="md:col-span-2 p-6 rounded-xl bg-card border border-white/5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Skill Name</label>
              <input
                {...register("name")}
                placeholder="e.g. Next.js, Python, PostgreSQL"
                className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
              {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Category</label>
              <select
                {...register("category")}
                className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              >
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Database">Database</option>
                <option value="DevOps & Tools">DevOps & Tools</option>
                <option value="Machine Learning">Machine Learning</option>
                <option value="Soft Skills">Soft Skills</option>
              </select>
              {errors.category && <p className="text-xs text-red-400">{errors.category.message}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-white/80">Short Description (Optional)</label>
              <input
                {...register("description")}
                placeholder="e.g. Used for building server-rendered React applications"
                className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-white/80">Website URL (Optional)</label>
              <input
                {...register("website_url")}
                placeholder="https://reactjs.org"
                className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
              {errors.website_url && <p className="text-xs text-red-400">{errors.website_url.message}</p>}
            </div>

            <div className="flex items-center justify-between border border-white/5 p-4 rounded-lg bg-white/5 mt-2">
              <div>
                <h4 className="text-white font-medium">Feature this skill?</h4>
                <p className="text-xs text-muted">Featured skills appear highlighted or larger.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" {...register("featured")} className="sr-only peer" />
                <div className="w-11 h-6 bg-background peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary border border-white/10"></div>
              </label>
            </div>

            <div className="flex items-center justify-between border border-white/5 p-4 rounded-lg bg-white/5 mt-2">
              <div>
                <h4 className="text-white font-medium">Status</h4>
                <p className="text-xs text-muted">Draft skills are hidden from the public.</p>
              </div>
              <select
                {...register("status")}
                className="px-3 py-1.5 text-sm rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

          </div>
        </div>
      </div>
    </form>
  );
}
