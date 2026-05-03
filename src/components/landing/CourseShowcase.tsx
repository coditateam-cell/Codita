// src/components/landing/CourseShowcase.tsx
'use client'; // <-- This is the main fix

import { useState, useEffect } from 'react';
import { createClient } from "@/lib/supabase/client"; // <-- Use the CLIENT helper
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import ScrollReveal from '@/components/landing/ScrollReveal';

// 1. Define the type for the courses
type Course = {
  id: string;
  title: string;
  description: string | null;
};

export function CourseShowcase() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 2. Fetch data on the client side
  useEffect(() => {
    async function getFeaturedCourses() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("career_paths")
        .select("id, title, description")
        .eq("is_featured", true)
        .order("title");

      if (error) {
        console.error("Error fetching featured courses:", error);
      } else {
        setCourses(data || []);
      }
      setIsLoading(false);
    }

    getFeaturedCourses();
  }, []); // Empty array means this runs once on mount

  // 3. Show a loader while fetching
  if (isLoading) {
    return (
      <section className="py-24 bg-background">
        <div className="container mx-auto max-w-6xl text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground mt-4">Loading courses...</p>
        </div>
      </section>
    );
  }

  if (courses.length === 0) {
    return null; // Don't render if no courses
  }

  // 4. This is the same UI as before, now wrapped in a client component
  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto max-w-6xl">
        <ScrollReveal>
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-6">
            Explore Our Learning Paths
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground text-center mb-12 max-w-3xl mx-auto">
            From &quot;Hello, World!&quot; to your first major project, we have a path
            for every goal.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => (
            <ScrollReveal key={course.id}>
              <Card className="flex flex-col justify-between h-full shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>{course.description}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button asChild variant="secondary" className="w-full">
                    <Link href="/login">
                      Learn More
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}