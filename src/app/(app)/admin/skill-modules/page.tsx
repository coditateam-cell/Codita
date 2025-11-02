// src/app/(app)/admin/skill-modules/page.tsx

// --- FIX 1: Import the component AND the new exported type ---
import { SkillModuleManager, type SkillModule } from "@/components/admin/SkillModuleManager";
import { createServer } from "@/lib/supabase/server";

export default async function AdminSkillModulesPage() {
  const supabase = await createServer();
  
  // 1. Get the skill modules
  const { data, error: skillsError } = await supabase
    .from("skill_modules")
    .select(`
      id, 
      name, 
      description,
      languages ( id, name ) 
    `)
    .order("name");

  // 2. Get all languages for the dropdown
  const { data: languages, error: languagesError } = await supabase
    .from("languages")
    .select("id, name")
    .order("name");

  // --- FIX 2: Cast the data (which is any[] | null) to our correct type ---
  const skills = data as SkillModule[] | null;

  return (
    <div className="container mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">Manage Skill Modules (Boxes)</h1>
      
      <SkillModuleManager 
        // This prop now matches the expected type perfectly
        initialSkills={skills || []} 
        languages={languages || []}
      />
    </div>
  );
}