// src/components/layout/CourseSwitcher.tsx
"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, PlusCircle, Loader2 } from "lucide-react";
import { switchCourse } from "@/app/actions/switchCourse";
import { toast } from "sonner";

// Define the type for our enrollment data
type EnrollmentData = {
  id: string;
  is_active: boolean;
  path: { id: string; title: string } | null;
};

export function CourseSwitcher() {
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<EnrollmentData[]>([]);
  const [activeTitle, setActiveTitle] = useState("Dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Fetch all the user's enrollments on component mount
  useEffect(() => {
    async function fetchEnrollments() {
      const supabase = createClient();
      const { data, error } = (await supabase
        .from("user_enrollments")
        .select(`
          id,
          is_active,
          path:career_paths ( id, title )
        `)
        // No user.id filter, RLS (Row Level Security) will handle it
        .order("enrolled_at", { ascending: false })) as { data: EnrollmentData[] | null; error: any };

      if (data) {
        setEnrollments(data as EnrollmentData[]);
        const active = data.find((e: any) => e.is_active);
        if (active && active.path) {
          setActiveTitle(active.path.title);
        }
      }
      setIsLoading(false);
    }

    fetchEnrollments();
  }, []);

  const handleSwitch = (enrollmentId: string) => {
    const active = enrollments.find((e) => e.is_active);
    if (active?.id === enrollmentId) {
      return; // Already on this course
    }

    startTransition(async () => {
      try {
        await switchCourse(enrollmentId);
        toast.success("Switched course successfully!");
        // The server action will handle the redirect
      } catch (error) {
        toast.error("Failed to switch course.");
      }
    });
  };

  if (isLoading) {
    return (
      <Button
        variant="ghost"
        className="flex h-9 w-fit items-center justify-start gap-2 px-3 text-lg font-semibold"
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex h-9 w-fit items-center justify-start gap-2 px-3 text-lg font-semibold"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>{activeTitle}</span>
              <ChevronsUpDown className="h-4 w-4 text-muted-foreground" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        {enrollments.map((enrollment) => (
          <DropdownMenuItem
            key={enrollment.id}
            onSelect={() => handleSwitch(enrollment.id)}
            disabled={isPending}
            className="justify-between"
          >
            {enrollment.path?.title || "Unknown Course"}
            {enrollment.is_active && <Check className="h-4 w-4" />}
          </DropdownMenuItem>
        ))}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild>
          <Link href="/courses">
            <PlusCircle className="mr-2 h-4 w-4" />
            Start Another Course
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}