// src/components/admin/LanguageManager.tsx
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Tables } from "@/types/supabase"; // <-- IMPORT THE NEW TYPES

// Use Pick to create a precise type from the generated types
type Language = Pick<Tables<"languages">, "id" | "name" | "icon_svg">;

interface LanguageManagerProps {
  initialLanguages: Language[];
}

export function LanguageManager({ initialLanguages }: LanguageManagerProps) {
  const supabase = createClient();
  const [languages, setLanguages] = useState(initialLanguages);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("");

  const handleAddLanguage = async () => {
    if (!newName) {
      toast.error("Language name is required.");
      return;
    }
    setIsLoading(true);

    const { data, error } = await supabase
      .from("languages")
      .insert({
        name: newName,
        icon_svg: newIcon || null,
      })
      .select("id, name, icon_svg")
      .single();

    if (error) {
      toast.error(`Failed to add language: ${error.message}`);
    } else if (data) {
      toast.success(`Language "${data.name}" added successfully!`);
      // Add to local state (no type casting needed now)
      setLanguages([...languages, data]);
      setNewName("");
      setNewIcon("");
      setIsOpen(false);
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>All Languages</CardTitle>
          <CardDescription>
            Languages available for topics, questions, and courses.
          </CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Language
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Language</DialogTitle>
              <DialogDescription>
                Add a new programming language to the platform.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., JavaScript"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="icon" className="text-right">
                  Icon (SVG)
                </Label>
                <Input
                  id="icon"
                  value={newIcon}
                  onChange={(e) => setNewIcon(e.target.value)}
                  className="col-span-3"
                  placeholder="<svg>... (optional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="submit" 
                onClick={handleAddLanguage} 
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Language"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {languages.length === 0 ? (
          <p className="text-muted-foreground">No languages added yet.</p>
        ) : (
          <ul className="divide-y">
            {languages.map((lang) => (
              <li key={lang.id} className="flex items-center justify-between py-3">
                <span className="font-medium">{lang.name}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}