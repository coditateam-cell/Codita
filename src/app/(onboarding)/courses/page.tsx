// src/app/(onboarding)/courses/page.tsx
import { createServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { CourseCatalogClient } from "@/components/onboarding/CourseCatalogClient";
import { Tables } from "@/types/supabase";

// Define the type for the data we're fetching
type CareerPathWithSkills = Tables<"career_paths"> & {
  skill_modules: Array<{ id: string; name: string }>;
};

async function getCourseCatalog() {
  const supabase = await createServer();

  // Fetch all career paths and their *linked* skill modules
  // This lets us know what questions to ask (e.g., HTML, CSS, JS for Web Dev)
  const { data, error } = await supabase
    .from("career_paths")
    .select(`
      id,
      title,
      description,
      path_type,
      is_featured,
      skill_modules ( id, name )
    `);

  if (error) {
    console.error("Error fetching course catalog:", error);
    return [];
  }

  return data as CareerPathWithSkills[];
}

export default async function CourseCatalogPage() {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  const courses = await getCourseCatalog();

  if (courses.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>No courses are available at this time. Please check back later.</p>
      </div>
    );
  }

  return <CourseCatalogClient courses={courses} />;
}