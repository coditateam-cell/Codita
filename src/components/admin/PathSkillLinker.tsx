// src/components/admin/PathSkillLinker.tsx
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { type Path, type Skill } from "./MappingClientPage";
import { PlusCircle, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { Tables } from "@/types/supabase";

// This type is correct. The problem is with the data being assigned.
type PathSkill = Tables<"career_path_skill_modules"> & {
  skill_modules: {
    name: string;
    languages: { name: string | null } | null;
  };
};

interface PathSkillLinkerProps {
  allPaths: Path[];
  allSkills: Skill[];
}

export function PathSkillLinker({
  allPaths,
  allSkills,
}: PathSkillLinkerProps) {
  const supabase = createClient();
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);
  const [currentSkills, setCurrentSkills] = useState<PathSkill[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSkillToAdd, setSelectedSkillToAdd] = useState<string | null>(null);

  // Fetch linked skills when a path is selected
  useEffect(() => {
    if (!selectedPathId) {
      setCurrentSkills([]);
      return;
    }

    const fetchLinkedSkills = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("career_path_skill_modules")
        .select(`
          path_id,
          skill_id,
          sequence_in_path,
          skill_modules (
            name,
            languages ( name )
          )
        `)
        .eq("path_id", selectedPathId)
        .order("sequence_in_path", { ascending: true });

      if (error) {
        toast.error(`Failed to fetch skills: ${error.message}`);
      } else {
        // --- FIX: Force cast the data to the correct type ---
        setCurrentSkills(data as unknown as PathSkill[]);
      }
      setLoading(false);
    };

    fetchLinkedSkills();
  }, [selectedPathId, supabase]);

  // Handle adding a new skill to the selected path
  const handleAddSkill = async () => {
    if (!selectedPathId || !selectedSkillToAdd) {
      toast.error("Please select a path and a skill to add.");
      return;
    }

    const nextSequence = (currentSkills[currentSkills.length - 1]?.sequence_in_path || 0) + 1;

    const { data, error } = await supabase
      .from("career_path_skill_modules")
      .insert({
        path_id: selectedPathId,
        skill_id: selectedSkillToAdd,
        sequence_in_path: nextSequence,
      })
      .select(`
        path_id,
        skill_id,
        sequence_in_path,
        skill_modules (
          name,
          languages ( name )
        )
      `)
      .single();

    if (error) {
      toast.error(`Failed to add skill: ${error.message}`);
    } else {
      toast.success("Skill added to path!");
      // --- FIX: Force cast the single returned object ---
      setCurrentSkills([...currentSkills, data as unknown as PathSkill]);
      setSelectedSkillToAdd(null);
    }
  };

  // Handle removing a skill from the path
  const handleRemoveSkill = async (skillId: string) => {
    const { error } = await supabase
      .from("career_path_skill_modules")
      .delete()
      .eq("path_id", selectedPathId)
      .eq("skill_id", skillId);
    
    if (error) {
      toast.error(`Failed to remove skill: ${error.message}`);
    } else {
      toast.success("Skill removed from path.");
      setCurrentSkills(currentSkills.filter(s => s.skill_id !== skillId));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Blueprints (Path → Skills)</CardTitle>
        <CardDescription>
          Select a Career Path to see and edit its &quot;blueprint&quot; of skill modules.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 1. Path Selector */}
        <div>
          <label className="text-sm font-medium">Select a Career Path</label>
          <Select onValueChange={setSelectedPathId} value={selectedPathId || ""}>
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select a path..." />
            </SelectTrigger>
            <SelectContent>
              {allPaths.map((path) => (
                <SelectItem key={path.id} value={path.id}>
                  {path.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedPathId && (
          <>
            {/* 2. Add New Skill Form */}
            <div className="flex gap-2">
              <Select onValueChange={setSelectedSkillToAdd} value={selectedSkillToAdd || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a skill to add..." />
                </SelectTrigger>
                <SelectContent>
                  {allSkills
                    .filter(
                      (skill) =>
                        !currentSkills.find((s) => s.skill_id === skill.id)
                    ) 
                    .map((skill) => (
                      <SelectItem key={skill.id} value={skill.id}>
                        {skill.name}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({skill.languages?.name || "N/A"})
                        </span>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Button onClick={handleAddSkill}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Skill
              </Button>
            </div>

            {/* 3. Current Skills List */}
            <div className="border rounded-lg p-4 space-y-2">
              <h4 className="font-semibold">
                Current Blueprint (Ordered)
              </h4>
              {loading && <p>Loading...</p>}
              {!loading && currentSkills.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No skills added to this path yet.
                </p>
              )}
              {currentSkills.map((link) => (
                <div
                  key={link.skill_id}
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-primary">
                      {link.sequence_in_path}.
                    </span>
                    <div>
                      <span className="font-medium">
                        {link.skill_modules.name}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2">
                        ({link.skill_modules.languages?.name || "N/A"})
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveSkill(link.skill_id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}