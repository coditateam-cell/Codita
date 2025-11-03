// src/app/actions/switchCourse.ts
"use server";

import { createServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function switchCourse(enrollmentId: string) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Call our new SQL function to do the switch
  const { error } = await supabase.rpc('set_active_enrollment', {
    user_id_input: user.id,
    new_enrollment_id_input: enrollmentId
  });

  if (error) {
    console.error("Error switching course:", error);
    throw new Error("Could not switch course.");
  }

  // Revalidate the entire app layout to reload all data
  revalidatePath("/(app)", "layout");
  redirect("/"); // Redirect to the dashboard
}