// src/components/admin/SkillModuleManager.tsx
"use client";

import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Tables } from "@/types/supabase";

// Types from our generated file
type Language = Pick<Tables<"languages">, "id" | "name">;

// --- FIX 1: Export this type so the server page can import and use it ---
export type SkillModule = Pick<
  Tables<"skill_modules">, 
  "id" | "name" | "description"
> & {
  // This is the correct shape (many-to-one), even if TS gets it wrong
  languages: { id: string; name: string } | null; 
};

interface SkillModuleManagerProps {
  initialSkills: SkillModule[];
  languages: Language[];
}

export function SkillModuleManager({ 
  initialSkills, 
  languages 
}: SkillModuleManagerProps) {
  const supabase = createClient();
  const [skills, setSkills] = useState(initialSkills);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [selectedLanguageId, setSelectedLanguageId] = useState<string | null>(null);

  const handleAddSkill = async () => {
    if (!newName || !selectedLanguageId) {
      toast.error("Skill name and language are required.");
      return;
    }
    setIsLoading(true);

    const { data, error } = await supabase
      .from("skill_modules")
      .insert({
        name: newName,
        description: newDescription || null,
        language_id: selectedLanguageId,
      })
      .select(`
        id, 
        name, 
        description,
        languages ( id, name )
      `)
      .single();

    if (error) {
      toast.error(`Failed to add skill: ${error.message}`);
    } else if (data) {
      toast.success(`Skill "${data.name}" added successfully!`);
      
      // --- FIX 2: Use 'as unknown as' to bypass the faulty TS inference ---
      // This tells TS "I know the shape better than you."
      setSkills([...skills, data as unknown as SkillModule]);
      
      // Reset form
      setNewName("");
      setNewDescription("");
      setSelectedLanguageId(null);
      setIsOpen(false);
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>All Skill Modules</CardTitle>
          <CardDescription>
            The &quot;Boxes&quot; of skills that make up a Career Path.
          </CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Skill Module
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Skill Module</DialogTitle>
              <DialogDescription>
                Define a new skill &quot;Box&quot; (e.g., &quot;JavaScript Basics&quot;).
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {/* Language Dropdown */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="language" className="text-right">
                  Language
                </Label>
                <Select
                  value={selectedLanguageId || ""}
                  onValueChange={setSelectedLanguageId}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.id} value={lang.id}>
                        {lang.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Name Input */}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., React Hooks"
                />
              </div>

              {/* Description Textarea */}
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="col-span-3"
                  placeholder="A brief description (optional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="submit" 
                onClick={handleAddSkill} 
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Skill"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {skills.length === 0 ? (
          <p className="text-muted-foreground">No skill modules added yet.</p>
        ) : (
          <ul className="divide-y">
            {skills.map((skill) => (
              <li key={skill.id} className="flex flex-col py-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{skill.name}</span>
                  <span className="text-xs font-semibold text-muted-foreground py-1 px-2 rounded-full bg-muted">
                    {/* This code is now type-safe */}
                    {skill.languages?.name || "No Language"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {skill.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}