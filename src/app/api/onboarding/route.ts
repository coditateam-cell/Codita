// src/app/api/onboarding/route.ts (Corrected + Auto-Complete Logic)
import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  console.log("\n--- NEW ONBOARDING REQUEST ---");
  const supabase = await createServer();

  try {
    //
    // STEP 1: Get user and choices
    //
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });

    const { knowledge_level, primary_goal, learning_style } = await request.json();
    console.log(`[LOG] Received Choices: knowledge_level=${knowledge_level}, primary_goal=${primary_goal}, learning_style=${learning_style}`);

    if (!knowledge_level || !primary_goal || !learning_style) {
        console.error("[ERROR] Missing onboarding choices.");
        return NextResponse.json({ error: "Missing required onboarding choices." }, { status: 400 });
    }

    //
    // STEP 2: Find the roadmap in 'roadmap_mapping' table
    //
    const { data: mapping, error: mappingError } = await supabase
      .from("roadmap_mapping")
      .select("topic_codes")
      .eq("knowledge_level", knowledge_level)
      .eq("goal_code", primary_goal)
      .single();

    console.log(`[LOG] Fetched from roadmap_mapping:`, mapping);
    if (mappingError) console.error("[ERROR] Mapping Error:", mappingError);

    if (!mapping || !mapping.topic_codes) {
      console.error("[FATAL] Could not find a mapping or topic_codes is empty.");
      // If no mapping, still update profile but return a specific message/status later
      // For now, let's proceed to profile update but acknowledge no roadmap was found
      // Consider adding a specific profile status or flag indicating onboarding happened but no roadmap exists yet.
    }
    // Handle potentially empty topic_codes gracefully
    const topic_codes = mapping?.topic_codes || [];
    console.log(`[LOG] Extracted topic_codes:`, topic_codes);

    //
    // STEP 3: Get topic IDs and auto_complete flag from the 'topics' table
    //
    let topicsToProcess: { id: string; title: string; topic_code: string; auto_complete: boolean }[] = [];
    if (topic_codes.length > 0) {
      const { data: topics, error: topicsError } = await supabase
        .from("topics")
        .select("id, title, topic_code, auto_complete") // <-- Fetch auto_complete flag
        .in("topic_code", topic_codes);

      console.log(`[LOG] Matched topics from 'topics' table:`, topics);
      if (topicsError) {
        console.error("[ERROR] Topics Error:", topicsError);
        // Decide how critical this is. Maybe log and continue with profile update?
      } else {
        topicsToProcess = topics || [];
      }
    } else {
         console.warn("[WARN] No topic codes found from mapping. Skipping topic fetch.");
    }


    //
    // STEP 4: Prepare and insert roadmap and progress data
    //
    const roadmapToInsert = topicsToProcess.map((topic, index) => ({
      user_id: user.id,
      topic_id: topic.id,
      sequence: index + 1,
      // Use the auto_complete flag to set the initial status
      status: topic.auto_complete ? 'completed' : 'not_started'
    }));

    console.log(`[LOG] Data to insert into user_roadmap_topics:`, JSON.stringify(roadmapToInsert, null, 2));

    if (roadmapToInsert.length > 0) {
        // Insert roadmap topics
        const { error: insertRoadmapError } = await supabase.from("user_roadmap_topics").insert(roadmapToInsert);
        if (insertRoadmapError) {
            console.error("[ERROR] Failed to insert roadmap topics:", insertRoadmapError);
            throw insertRoadmapError; // Throw error to prevent profile update if roadmap fails
        }

        // --- ADDED BLOCK: Insert progress for auto-completed topics ---
        const progressToInsert = topicsToProcess
          .filter(topic => topic.auto_complete) // Filter for auto-complete topics
          .map(topic => ({
            user_id: user.id,
            topic_id: topic.id,
            level: 'completed', // Mark level as completed
            assignment_completed: true // Mark assignment as completed too
            // completed_at: new Date().toISOString() // Optional: add timestamp
          }));

        if (progressToInsert.length > 0) {
          console.log(`[LOG] Inserting auto-complete progress for topics:`, progressToInsert.map(p => p.topic_id));
          const { error: insertProgressError } = await supabase.from("user_topic_progress").insert(progressToInsert);
          if (insertProgressError) {
            // Log this error but maybe don't stop the whole process
            console.error("[ERROR] Failed to insert auto-complete progress:", insertProgressError);
          }
        }
        // --- END ADDED BLOCK ---

    } else {
      console.warn("[WARN] No topics to insert for roadmap. Proceeding to profile update.");
    }


    //
    // STEP 5: Update profile (including learning_style)
    //
    console.log(`[LOG] Updating profile ${user.id} with:`, { knowledge_level, primary_goal, learning_style });
    const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({ knowledge_level, primary_goal, learning_style })
        .eq("id", user.id);

    if (profileUpdateError) {
        console.error("[ERROR] Failed to update profile:", profileUpdateError);
        // Log it but still return success as roadmap (if any) might be generated
    } else {
        console.log(`[LOG] Profile ${user.id} updated successfully.`);
    }

    revalidatePath('/roadmap'); // Revalidate relevant paths
    revalidatePath('/(app)/(dashboard)', 'layout'); // Revalidate dashboard layout too

    return NextResponse.json({ message: "Onboarding complete, roadmap generated successfully!" });

  } catch (error) {
    console.error("An unexpected server error occurred during onboarding:", error);
    // Ensure error is an instance of Error before accessing message
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return NextResponse.json({ error: `An unexpected error occurred during onboarding: ${errorMessage}` }, { status: 500 });
  }
}