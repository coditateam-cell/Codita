// src/app/(app)/admin/mappings/page.tsx

// --- FIX 1: Import the types from the client component ---
import { 
  MappingClientPage, 
  type Skill, 
  type Topic 
} from "@/components/admin/MappingClientPage";
import { createServer } from "@/lib/supabase/server";

// We fetch all data needed for both tabs here, on the server
export default async function AdminMappingsPage() {
  const supabase = await createServer();

  // 1. Get all Career Paths
  const { data: paths } = await supabase
    .from("career_paths")
    .select("id, title")
    .order("title");

  // 2. Get all Skill Modules
  const { data: skillsData } = await supabase
    .from("skill_modules")
    .select("id, name, languages (id, name)")
    .order("name");

  // 3. Get all Topics
  const { data: topicsData } = await supabase
    .from("topics")
    .select("id, title, languages (id, name)")
    .order("title");

  // --- FIX 2: Cast the 'any[]' data to our correct, manually-defined types ---
  const skills = skillsData as Skill[] | null;
  const topics = topicsData as Topic[] | null;

  return (
    <div className="container mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">Course & Skill Mappings</h1>
      <p className="text-muted-foreground mb-6">
        This is the control center for designing your courses.
        <br />
        <b>Step 1:</b> Use &apos;Course Blueprints&apos; to define the skills in each path.
        <br />
        <b>Step 2:</b> Use &apos;Skill Roadmaps&apos; to define the topics for each skill level.
      </p>

      <MappingClientPage
        allPaths={paths || []}
        allSkills={skills || []} // This prop is now correctly typed
        allTopics={topics || []} // This prop is now correctly typed
      />
    </div>
  );
}