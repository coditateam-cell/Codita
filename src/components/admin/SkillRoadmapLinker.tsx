// src/components/admin/SkillRoadmapLinker.tsx
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { type Skill, type Topic } from "./MappingClientPage"; // Import types
import { SkillLevelEditor } from "./SkillLevelEditor"; // We will create this next
import { Tables } from "@/types/supabase";

// This is our mapping table row
type SkillMapping = Tables<"skill_module_mapping">;

interface SkillRoadmapLinkerProps {
  allSkills: Skill[];
  allTopics: Topic[];
}

export function SkillRoadmapLinker({
  allSkills,
  allTopics,
}: SkillRoadmapLinkerProps) {
  const supabase = createClient();
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [currentSkill, setCurrentSkill] = useState<Skill | null>(null);
  const [topicsForSkill, setTopicsForSkill] = useState<Topic[]>([]);
  const [currentMappings, setCurrentMappings] = useState<SkillMapping[]>([]);
  const [loading, setLoading] = useState(false);

  // Levels we will manage
  const knowledgeLevels = [
    { value: 1, label: "Beginner (Levels 1-3)" },
    { value: 2, label: "Intermediate (Levels 4-6)" },
    { value: 3, label: "Advanced (Levels 7-8)" },
  ];

  // 1. When a skill is selected, filter all topics by that skill's language
  //    and fetch its existing roadmap mappings
  useEffect(() => {
    if (!selectedSkillId) {
      setCurrentSkill(null);
      setTopicsForSkill([]);
      setCurrentMappings([]);
      return;
    }

    const skill = allSkills.find((s) => s.id === selectedSkillId);
    if (!skill) return;

    setCurrentSkill(skill);

    // Filter topics that match the skill's language
    const langId = skill.languages?.id;
    const relevantTopics = allTopics.filter(
      (t) => t.languages?.id === langId
    );
    setTopicsForSkill(relevantTopics);

    // Fetch existing mappings from DB
    const fetchMappings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("skill_module_mapping")
        .select("*")
        .eq("skill_id", selectedSkillId);

      if (error) {
        toast.error(`Failed to fetch mappings: ${error.message}`);
      } else {
        setCurrentMappings(data || []);
      }
      setLoading(false);
    };

    fetchMappings();
  }, [selectedSkillId, allSkills, allTopics, supabase]);

  // Callback for when a level's roadmap is saved in the dialog
  const onMappingSaved = (savedMapping: SkillMapping) => {
    // Update local state to show the new mapping
    setCurrentMappings((prev) =>
      prev.filter((m) => m.knowledge_level !== savedMapping.knowledge_level)
         .concat(savedMapping)
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill Roadmaps (Skill → Topics)</CardTitle>
        <CardDescription>
          Select a Skill, then define the topic roadmaps for each
          knowledge level. This replaces the old CSV.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 1. Skill Selector */}
        <div>
          <label className="text-sm font-medium">Select a Skill Module</label>
          <Select onValueChange={setSelectedSkillId} value={selectedSkillId || ""}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select a skill..." />
            </SelectTrigger>
            <SelectContent>
              {allSkills.map((skill) => (
                <SelectItem key={skill.id} value={skill.id}>
                  {skill.name}{" "}
                  <span className="text-xs text-muted-foreground">
                    ({skill.languages?.name || "N/A"})
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. Level Editors */}
        {selectedSkillId && !loading && (
          <div className="grid gap-4 md:grid-cols-3">
            {knowledgeLevels.map((level) => {
              // Find the mapping for this specific level (e.g., "Beginner")
              const mapping = currentMappings.find(
                (m) => m.knowledge_level === level.value
              );
              
              return (
                <SkillLevelEditor
                  key={level.value}
                  skill={currentSkill!}
                  level={level}
                  mapping={mapping}
                  availableTopics={topicsForSkill}
                  onMappingSaved={onMappingSaved}
                />
              );
            })}
          </div>
        )}
        {loading && <p>Loading mappings...</p>}
      </CardContent>
    </Card>
  );
}