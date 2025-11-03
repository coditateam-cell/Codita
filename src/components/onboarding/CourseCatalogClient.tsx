// src/components/onboarding/CourseCatalogClient.tsx
"use client";

import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tables } from "@/types/supabase";
import { ArrowRight } from "lucide-react";

// Define the type again for this client component
type CareerPathWithSkills = Tables<"career_paths"> & {
  skill_modules: Array<{ id: string; name: string }>;
};

interface CourseCatalogClientProps {
  courses: CareerPathWithSkills[];
}

export function CourseCatalogClient({ courses }: CourseCatalogClientProps) {
  const router = useRouter();

  // When a user clicks, we send them to the wizard with the course ID
  // This is the key part of the new flow
  const handleSelectCourse = (courseId: string) => {
    router.push(`/onboarding?pathId=${courseId}`);
  };

  return (
    <div className="container mx-auto max-w-4xl py-12">
      <h1 className="mb-4 text-center text-3xl font-bold">
        Choose Your Learning Path
      </h1>
      <p className="mb-8 text-center text-lg text-muted-foreground">
        Select a path to get started. You can always switch paths later.
      </p>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle>{course.title}</CardTitle>
              <CardDescription>{course.description}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button
                onClick={() => handleSelectCourse(course.id)}
                className="w-full"
              >
                Start This Path
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}