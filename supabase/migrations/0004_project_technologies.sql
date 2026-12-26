-- Add technologies array to projects
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS technologies TEXT[] DEFAULT '{}';
