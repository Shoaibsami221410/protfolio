"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectSchema, type ProjectInput } from "@/lib/validations/projects";
import { createProjectAction } from "@/app/(admin)/admin/(dashboard)/projects/actions";
import { fetchGithubRepoData } from "@/app/(admin)/admin/(dashboard)/projects/github-actions";
import { toast } from "sonner";
import { Loader2, Save, Code, DownloadCloud } from "lucide-react";
import { useRouter } from "next/navigation";

export function ProjectForm() {
  const [isPending, startTransition] = useTransition();
  const [isFetchingGithub, setIsFetchingGithub] = useState(false);
  const [githubUrlInput, setGithubUrlInput] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: "",
      slug: "",
      short_description: "",
      description: "",
      category: "Web",
      year: new Date().getFullYear().toString(),
      status: "draft",
      featured: false,
    },
  });

  const handleGithubFetch = async () => {
    if (!githubUrlInput) {
      toast.error("Please enter a GitHub URL first.");
      return;
    }

    setIsFetchingGithub(true);
    try {
      const result = await fetchGithubRepoData(githubUrlInput);
      
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.success && result.data) {
        setValue("title", result.data.title);
        // Auto-generate slug from title
        setValue("slug", result.data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
        setValue("short_description", result.data.short_description);
        setValue("github_url", result.data.github_url);
        setValue("live_url", result.data.live_url || "");
        
        toast.success("Successfully imported data from GitHub!");
      }
    } catch (err) {
      toast.error("An unexpected error occurred while fetching.");
    } finally {
      setIsFetchingGithub(false);
    }
  };

  const onSubmit = (data: ProjectInput) => {
    startTransition(async () => {
      const result = await createProjectAction(data);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Project created successfully.");
        router.push("/admin/projects");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8 pb-12">
      {/* GitHub Auto-Fetch Card */}
      <div className="p-6 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 shadow-xl max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-end relative overflow-hidden">
        <Code className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5 opacity-50" />
        <div className="flex-1 space-y-2 w-full z-10">
          <label className="text-sm font-medium text-white/80">Auto-fill from GitHub Repository</label>
          <input
            type="text"
            value={githubUrlInput}
            onChange={(e) => setGithubUrlInput(e.target.value)}
            placeholder="https://github.com/username/repository"
            className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>
        <button
          onClick={handleGithubFetch}
          disabled={isFetchingGithub}
          className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2 bg-white text-black hover:bg-gray-200 disabled:opacity-50 font-medium rounded-lg transition-colors z-10"
        >
          {isFetchingGithub ? <Loader2 className="w-4 h-4 animate-spin" /> : <DownloadCloud className="w-4 h-4" />}
          Fetch Repo
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Save Bar (Sticky) */}
        <div className="sticky -top-4 md:-top-8 z-20 flex items-center justify-between p-4 -mx-4 md:-mx-8 mb-8 bg-[#0a0510]/95 backdrop-blur-md border-b border-white/10 shadow-xl">
          <h2 className="text-lg font-medium text-white">Project Details</h2>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white font-medium rounded-lg transition-colors shadow-[0_0_15px_rgba(168,85,247,0.4)]"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Project
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="md:col-span-2 p-6 rounded-xl bg-card border border-white/5 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-white/80">Project Title</label>
                <input
                  {...register("title")}
                  onChange={(e) => {
                    register("title").onChange(e);
                    // Auto-update slug if empty
                    const val = e.target.value;
                    setValue("slug", val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                  }}
                  placeholder="e.g. Next.js Portfolio"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">URL Slug</label>
                <input
                  {...register("slug")}
                  placeholder="e.g. nextjs-portfolio"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                {errors.slug && <p className="text-xs text-red-400">{errors.slug.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">Category</label>
                <select
                  {...register("category")}
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                >
                  <option value="Web">Web</option>
                  <option value="Mobile">Mobile</option>
                  <option value="AI / ML">AI / ML</option>
                  <option value="Full Stack">Full Stack</option>
                  <option value="Design">Design</option>
                </select>
                {errors.category && <p className="text-xs text-red-400">{errors.category.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-white/80">Short Description</label>
                <textarea
                  {...register("short_description")}
                  rows={2}
                  placeholder="A one or two sentence summary of the project..."
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                />
                {errors.short_description && <p className="text-xs text-red-400">{errors.short_description.message}</p>}
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-white/80">Full Description (Markdown supported)</label>
                <textarea
                  {...register("description")}
                  rows={6}
                  placeholder="Detailed explanation, problem statement, architecture..."
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">GitHub URL</label>
                <input
                  {...register("github_url")}
                  placeholder="https://github.com/..."
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                {errors.github_url && <p className="text-xs text-red-400">{errors.github_url.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">Live URL</label>
                <input
                  {...register("live_url")}
                  placeholder="https://myproject.com"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
                {errors.live_url && <p className="text-xs text-red-400">{errors.live_url.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-white/80">Year</label>
                <input
                  {...register("year")}
                  placeholder="2024"
                  className="w-full px-4 py-2 rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                />
              </div>
              
              <div className="flex items-center justify-between border border-white/5 p-4 rounded-lg bg-white/5 mt-2">
                <div>
                  <h4 className="text-white font-medium">Status</h4>
                  <p className="text-xs text-muted">Drafts are hidden.</p>
                </div>
                <select
                  {...register("status")}
                  className="px-3 py-1.5 text-sm rounded-lg bg-background border border-white/10 text-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="flex items-center justify-between border border-white/5 p-4 rounded-lg bg-white/5 mt-2 md:col-span-2">
                <div>
                  <h4 className="text-white font-medium">Feature this project?</h4>
                  <p className="text-xs text-muted">Featured projects appear larger on the homepage.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register("featured")} className="sr-only peer" />
                  <div className="w-11 h-6 bg-background peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary border border-white/10"></div>
                </label>
              </div>

            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
