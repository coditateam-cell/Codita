// src/app/api/onboarding/route.ts (Corrected + Auto-Complete Logic)
import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  console.log("\n--- (RE-)ONBOARDING REQUEST ---");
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

    // --- NEW: Fetch existing completed topics BEFORE deleting roadmap ---
    const { data: existingProgress, error: progressError } = await supabase
        .from('user_topic_progress')
        .select('topic_id')
        .eq('user_id', user.id)
        .filter('level', 'in', '("completed","advanced_completed")'); // Check for both completion levels

    if (progressError) {
        console.error("[ERROR] Failed to fetch existing progress:", progressError);
        // Decide if this is fatal. Maybe log and continue? For safety, let's throw.
        throw progressError;
    }
    const completedTopicIds = new Set(existingProgress?.map(p => p.topic_id) || []);
    console.log(`[LOG] User has already completed topics:`, Array.from(completedTopicIds));
    // --- END NEW ---
    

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

    // --- NEW: Delete existing roadmap BEFORE inserting new one ---
    console.log(`[LOG] Deleting existing roadmap for user ${user.id}`);
    const { error: deleteError } = await supabase
        .from('user_roadmap_topics')
        .delete()
        .eq('user_id', user.id);

    if (deleteError) {
        console.error("[ERROR] Failed to delete existing roadmap:", deleteError);
        throw deleteError; // Stop if deletion fails
    }
    console.log(`[LOG] Existing roadmap deleted.`);
    // --- END NEW ---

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

        // --- Update logic for progress: Ensure newly auto-completed are added ---
        // Find topics that are auto_complete AND were NOT previously completed
         const newProgressToInsert = topicsToProcess
          .filter(topic => topic.auto_complete && !completedTopicIds.has(topic.id)) // Only insert if auto_complete AND not already done
          .map(topic => ({
            user_id: user.id,
            topic_id: topic.id,
            level: 'completed',
            assignment_completed: true
          }));

        if (newProgressToInsert.length > 0) {
          console.log(`[LOG] Inserting NEW auto-complete progress for topics:`, newProgressToInsert.map(p => p.topic_id));
          // Use upsert here just in case, though insert should be fine after roadmap deletion
          const { error: insertProgressError } = await supabase.from("user_topic_progress").upsert(newProgressToInsert, { onConflict: 'user_id, topic_id' });
          if (insertProgressError) {
            console.error("[ERROR] Failed to insert new auto-complete progress:", insertProgressError);
          }
        }
        // --- End Update ---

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

    return NextResponse.json({ message: "Roadmap updated successfully!", redirectUrl: "/view-roadmap" });

  } catch (error) {
    console.error("An unexpected server error occurred during onboarding:", error);
    // Ensure error is an instance of Error before accessing message
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return NextResponse.json({ error: `An unexpected error occurred during onboarding: ${errorMessage}` }, { status: 500 });
  }
}