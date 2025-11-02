// src/components/admin/MappingClientPage.tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tables } from "@/types/supabase";
import { PathSkillLinker } from "./PathSkillLinker";
import { SkillRoadmapLinker } from "./SkillRoadmapLinker"; // <-- 1. IMPORT

// Define the types for the data we're receiving
type Path = Pick<Tables<"career_paths">, "id" | "title">;

type Skill = Pick<Tables<"skill_modules">, "id" | "name"> & {
  languages: { id: string; name: string } | null;
};

type Topic = Pick<Tables<"topics">, "id" | "title"> & {
  languages: { id: string; name: string } | null;
};

interface MappingClientPageProps {
  allPaths: Path[];
  allSkills: Skill[];
  allTopics: Topic[];
}

export function MappingClientPage({
  allPaths,
  allSkills,
  allTopics,
}: MappingClientPageProps) {
  return (
    <Tabs defaultValue="blueprints" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="blueprints">
          Step 1: Course Blueprints (Path → Skills)
        </TabsTrigger>
        <TabsTrigger value="roadmaps">
          Step 2: Skill Roadmaps (Skill → Topics)
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="blueprints" className="mt-6">
        <PathSkillLinker allPaths={allPaths} allSkills={allSkills} />
      </TabsContent>
      
      <TabsContent value="roadmaps" className="mt-6">
        {/* <-- 2. ADD THE NEW COMPONENT HERE --> */}
        <SkillRoadmapLinker allSkills={allSkills} allTopics={allTopics} />
      </TabsContent>
    </Tabs>
  );
}

// Re-exporting these types to avoid importing from a client component
export type { Path, Skill, Topic };