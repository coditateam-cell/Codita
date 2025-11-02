// src/app/(app)/admin/career-paths/page.tsx
import { CareerPathManager } from "@/components/admin/CareerPathManager";
import { createServer } from "@/lib/supabase/server";

export default async function AdminCareerPathsPage() {
  const supabase = await createServer();
  
  const { data: paths, error } = await supabase
    .from("career_paths")
    .select("id, title, description, is_featured")
    .order("title");

  return (
    <div className="container mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">Manage Career Paths (Stacks)</h1>
      
      <CareerPathManager initialPaths={paths || []} />
    </div>
  );
}