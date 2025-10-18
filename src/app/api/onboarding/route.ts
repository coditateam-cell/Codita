// src/app/api/onboarding/route.ts (Corrected)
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

    // --- FIX 1: Destructure learning_style ---
    const { knowledge_level, primary_goal, learning_style } = await request.json(); // Added learning_style here
    console.log(`[LOG] Received Choices: knowledge_level=${knowledge_level}, primary_goal=${primary_goal}, learning_style=${learning_style}`); // Added logging for learning_style

    // Add validation if needed (e.g., check if learning_style exists)
    if (!knowledge_level || !primary_goal || !learning_style) {
        console.error("[ERROR] Missing onboarding choices.");
        return NextResponse.json({ error: "Missing required onboarding choices." }, { status: 400 });
    }
    // --- END FIX 1 ---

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
      return NextResponse.json({ error: "Roadmap for this selection not found." }, { status: 404 });
    }
    const topic_codes = mapping.topic_codes;
    console.log(`[LOG] Extracted topic_codes:`, topic_codes);

    //
    // STEP 3: Get topic IDs from the 'topics' table using the codes
    //
    const { data: topics, error: topicsError } = await supabase
      .from("topics")
      .select("id, title, topic_code")
      .in("topic_code", topic_codes);

    console.log(`[LOG] Matched topics from 'topics' table:`, topics);
    if (topicsError) console.error("[ERROR] Topics Error:", topicsError);

    //
    // STEP 4: Prepare the data for insertion
    //
    const roadmapToInsert = topics?.map((topic, index) => ({
      user_id: user.id,
      topic_id: topic.id,
      sequence: index + 1,
      status: 'not_started'
    })) || [];

    console.log(`[FINAL LOG] Data to insert into user_roadmap_topics:`, JSON.stringify(roadmapToInsert, null, 2));

    if (roadmapToInsert.length === 0) {
      console.error("[FATAL] No topics to insert for roadmap. Proceeding to profile update.");
      // Don't return an error here, still need to update the profile
    } else {
        // Insert roadmap topics if any exist
        const { error: insertRoadmapError } = await supabase.from("user_roadmap_topics").insert(roadmapToInsert);
        if (insertRoadmapError) {
            console.error("[ERROR] Failed to insert roadmap topics:", insertRoadmapError);
            throw insertRoadmapError; // Throw error to prevent profile update if roadmap fails
        }
    }


    //
    // STEP 5: Update profile (including learning_style)
    //
    console.log(`[LOG] Updating profile ${user.id} with:`, { knowledge_level, primary_goal, learning_style });
    // --- FIX 2: Add learning_style to the update object ---
    const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({ knowledge_level, primary_goal, learning_style }) // Added learning_style here
        .eq("id", user.id);
    // --- END FIX 2 ---

    if (profileUpdateError) {
        console.error("[ERROR] Failed to update profile:", profileUpdateError);
        // Decide if this should be a fatal error or just logged
        // For now, let's log it but still return success as roadmap might be generated
        // return NextResponse.json({ error: "Failed to update profile preferences." }, { status: 500 });
    } else {
        console.log(`[LOG] Profile ${user.id} updated successfully.`);
    }

    revalidatePath('/roadmap'); // Revalidate relevant paths
    revalidatePath('/(app)/(dashboard)', 'layout'); // Revalidate dashboard layout too

    return NextResponse.json({ message: "Onboarding complete, roadmap generated successfully!" });

  } catch (error) {
    console.error("An unexpected server error occurred:", error);
    return NextResponse.json({ error: "An unexpected error occurred during onboarding." }, { status: 500 });
  }
}