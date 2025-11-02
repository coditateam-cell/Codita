// src/components/admin/CareerPathManager.tsx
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
import { Textarea } from "@/components/ui/textarea"; // Using Textarea for description
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { Tables } from "@/types/supabase";

// Our new type from the generated file
type CareerPath = Pick<
  Tables<"career_paths">, 
  "id" | "title" | "description" | "is_featured"
>;

interface CareerPathManagerProps {
  initialPaths: CareerPath[];
}

export function CareerPathManager({ initialPaths }: CareerPathManagerProps) {
  const supabase = createClient();
  const [paths, setPaths] = useState(initialPaths);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const handleAddPath = async () => {
    if (!newTitle) {
      toast.error("Path title is required.");
      return;
    }
    setIsLoading(true);

    const { data, error } = await supabase
      .from("career_paths")
      .insert({
        title: newTitle,
        description: newDescription || null,
      })
      .select("id, title, description, is_featured")
      .single();

    if (error) {
      toast.error(`Failed to add path: ${error.message}`);
    } else if (data) {
      toast.success(`Path "${data.title}" added successfully!`);
      setPaths([...paths, data]);
      setNewTitle("");
      setNewDescription("");
      setIsOpen(false);
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>All Career Paths</CardTitle>
          <CardDescription>
            The main learning "Stacks" users can enroll in.
          </CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Path
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Career Path</DialogTitle>
              <DialogDescription>
                Define a new high-level learning stack.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input
                  id="title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., Full Stack Web Dev"
                />
              </div>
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
                onClick={handleAddPath} 
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Path"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {paths.length === 0 ? (
          <p className="text-muted-foreground">No career paths added yet.</p>
        ) : (
          <ul className="divide-y">
            {paths.map((path) => (
              <li key={path.id} className="flex flex-col py-3">
                <span className="font-medium">{path.title}</span>
                <p className="text-sm text-muted-foreground">
                  {path.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}