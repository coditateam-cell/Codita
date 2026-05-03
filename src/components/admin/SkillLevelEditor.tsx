// src/components/admin/SkillLevelEditor.tsx
"use client";

import { useState, useEffect } from "react"; // <-- 1. Import useEffect
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Check, Edit } from "lucide-react";
import { type Skill, type Topic } from "./MappingClientPage";
import { Tables } from "@/types/supabase";
import { cn } from "@/lib/utils";

type SkillMapping = Tables<"skill_module_mapping">;
type Level = { value: number; label: string };

interface SkillLevelEditorProps {
  skill: Skill;
  level: Level;
  mapping: SkillMapping | undefined;
  availableTopics: Topic[];
  onMappingSaved: (mapping: SkillMapping) => void;
}

export function SkillLevelEditor({
  skill,
  level,
  mapping,
  availableTopics,
  onMappingSaved,
}: SkillLevelEditorProps) {
  const supabase = createClient();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // The list of topic IDs currently selected in the dialog
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(
    mapping?.topic_ids_list || []
  );

  // --- FIX: Changed useState to useEffect ---
  // This hook now correctly listens for changes to the 'mapping' prop
  // and updates the local 'selectedTopicIds' state.
  useEffect(() => {
    setSelectedTopicIds(mapping?.topic_ids_list || []);
  }, [mapping]);

  const handleSave = async () => {
    setIsLoading(true);
    
    const { data, error } = await supabase
      .from("skill_module_mapping")
      .upsert({
        id: mapping?.id, // Use existing ID if it exists, otherwise it's created
        skill_id: skill.id,
        knowledge_level: level.value,
        topic_ids_list: selectedTopicIds,
      })
      .select()
      .single();

    if (error) {
      toast.error(`Failed to save mapping: ${error.message}`);
    } else {
      toast.success(`Roadmap for "${level.label}" saved!`);
      onMappingSaved(data); // Pass the new/updated mapping back up
      setIsOpen(false);
    }
    setIsLoading(false);
  };

  const topicCount = mapping?.topic_ids_list?.length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{level.label}</CardTitle>
        <CardDescription>
          {topicCount} {topicCount === 1 ? "topic" : "topics"} in this roadmap.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="text-xs text-muted-foreground space-y-1">
          {/* Show first 3 topics as a preview */}
          {mapping?.topic_ids_list?.slice(0, 3).map((id) => {
            const topic = availableTopics.find((t) => t.id === id);
            return <li key={id}>{topic?.title || "Topic not found"}</li>;
          })}
          {topicCount > 3 && <li>...and {topicCount - 3} more.</li>}
        </ul>
      </CardContent>
      <CardFooter>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Edit className="mr-2 h-4 w-4" /> Edit Roadmap
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                Edit Roadmap: {level.label}
              </DialogTitle>
              <DialogDescription>
                For the &quot;{skill.name}&quot; skill. Select the topics
                a user at this level should learn.
              </DialogDescription>
            </DialogHeader>
            
            {/* This is the multi-select UI */}
            <Command className="border rounded-lg">
              <CommandInput placeholder="Search for topics..." />
              <CommandList className="max-h-[300px]">
                <CommandEmpty>No topics found.</CommandEmpty>
                <CommandGroup>
                  {availableTopics.map((topic) => {
                    const isSelected = selectedTopicIds.includes(topic.id);
                    return (
                      <CommandItem
                        key={topic.id}
                        onSelect={() => {
                          if (isSelected) {
                            setSelectedTopicIds(
                              selectedTopicIds.filter((id) => id !== topic.id)
                            );
                          } else {
                            setSelectedTopicIds([
                              ...selectedTopicIds,
                              topic.id,
                            ]);
                          }
                        }}
                      >
                        <div
                          className={cn(
                            "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "opacity-50 [&_svg]:invisible"
                          )}
                        >
                          <Check className="h-4 w-4" />
                        </div>
                        {topic.title}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>

            <DialogFooter>
              <Button 
                type="button" 
                onClick={handleSave} 
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Roadmap"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}