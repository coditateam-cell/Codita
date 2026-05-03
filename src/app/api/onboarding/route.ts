// src/app/api/onboarding/route.ts
import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { Tables } from "@/types/supabase";

// Define the type for the incoming request body
interface OnboardingRequestBody {
  pathId: string;
  knowledgeLevels: Record<string, number>; // e.g., {"level": 3} OR {"html": 2, "css": 1}
  primaryGoal: string | null; // e.g., "a" (only for LANGUAGE paths)
  learningStyle: string;
}

// Define the shape of topics we fetch
type TopicInfo = Pick<
  Tables<"topics">,
  "id" | "title" | "topic_code" | "auto_complete"
>;

export async function POST(request: Request) {
  console.log("\n--- NEW (PHASE 2) ONBOARDING REQUEST ---");
  const supabase = await createServer();

  try {
    //
    // STEP 1: Get user and new dynamic choices
    //
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 401 });
    }

    const {
      pathId,
      knowledgeLevels,
      primaryGoal, // May be null
      learningStyle,
    }: OnboardingRequestBody = await request.json();

    console.log(
      `[LOG] Received Choices: pathId=${pathId}, knowledgeLevels=${JSON.stringify(
        knowledgeLevels
      )}, primaryGoal=${primaryGoal}, learningStyle=${learningStyle}`
    );

    if (!pathId || !knowledgeLevels || !learningStyle) {
      console.error("[ERROR] Missing required onboarding choices.");
      return NextResponse.json(
        { error: "Missing required onboarding choices." },
        { status: 400 }
      );
    }

    //
    // STEP 2: Fetch the selected Career Path to determine its type
    //
    const { data: careerPath, error: pathError } = await supabase
      .from("career_paths")
      .select("id, title, path_type")
      .eq("id", pathId)
      .single();

    if (pathError || !careerPath) {
      console.error("[ERROR] Career path not found:", pathError);
      return NextResponse.json(
        { error: "Selected career path not found." },
        { status: 404 }
      );
    }

    console.log(
      `[LOG] Processing path: "${careerPath.title}" (Type: ${careerPath.path_type})`
    );

    //
    // STEP 3: Generate the topic list based on the path type
    //
    let topicsToProcess: TopicInfo[] = [];
    // --- FIX 1A: This variable will hold our final list of topic IDs ---
    let finalRoadmapTopicIds: string[] = [];

    if (careerPath.path_type === "LANGUAGE") {
      // --- LOGIC FOR "LANGUAGE" PATHS (Uses old roadmap_mapping) ---

      const knowledgeLevel = knowledgeLevels.level; // e.g., 3
      if (!knowledgeLevel || !primaryGoal) {
        console.error(
          "[ERROR] Missing knowledgeLevel or primaryGoal for LANGUAGE path."
        );
        return NextResponse.json(
          { error: "Missing choices for this path." },
          { status: 400 }
        );
      }

      console.log(
        `[LOG] LANGUAGE path: Using roadmap_mapping with level=${knowledgeLevel}, goal=${primaryGoal}`
      );

      const { data: mapping, error: mappingError } = await supabase
        .from("roadmap_mapping")
        .select("topic_codes")
        .eq("knowledge_level", knowledgeLevel)
        .eq("goal_code", primaryGoal)
        .single();

      if (mappingError) throw mappingError;

      const topic_codes = mapping?.topic_codes || [];
      if (topic_codes.length > 0) {
        const { data: topics, error: topicsError } = await supabase
          .from("topics")
          .select("id, title, topic_code, auto_complete")
          .in("topic_code", topic_codes);
        if (topicsError) throw topicsError;
        topicsToProcess = topics || [];
      }
    } else {
      // --- LOGIC FOR "CAREER" PATHS (Uses new skill_module_mapping) ---

      console.log(`[LOG] CAREER path: Using skill_module_mapping...`);

      // 1. Get all linked skill modules for this path, IN ORDER
      const { data: pathSkills, error: pathSkillsError } = await supabase
        .from("career_path_skill_modules")
        .select("sequence_in_path, skill_modules ( id, name )")
        .eq("path_id", pathId)
        .order("sequence_in_path", { ascending: true });

      if (pathSkillsError) throw pathSkillsError;

      const allTopicIdsForRoadmap: string[] = [];

      // 2. Loop through each skill, get its level, and find its topics
      for (const item of pathSkills) {
        // --- START FIX ---
        // Handle Supabase's ambiguous join type (object vs array)
        const skill_data = item.skill_modules;
        let skill: { id: string; name: string } | null = null;

        if (!skill_data) {
          continue; // Skip if null
        }

        if (Array.isArray(skill_data)) {
          if (skill_data.length > 0) {
            skill = skill_data[0]; // It's an array, take the first
          }
        } else {
          skill = skill_data; // It's an object
        }

        if (!skill) {
          continue; // Skip if no valid skill was found
        }
        // --- END FIX ---

        const skillName = skill.name.toLowerCase();
        const userLevel = knowledgeLevels[skillName]; // e.g., knowledgeLevels['html'] -> 2

        if (userLevel === undefined) {
          console.warn(
            `[WARN] No knowledge level provided for skill: ${skillName}`
          );
          continue;
        }

        console.log(
          `[LOG] ... processing skill "${skill.name}" at level ${userLevel}`
        );

        // 3. Find topic lists for this skill AT OR ABOVE the user's level
        const { data: mappings, error: skillMapError } = await supabase
          .from("skill_module_mapping")
          .select("topic_ids_list")
          .eq("skill_id", skill.id)
          .gte("knowledge_level", userLevel) // <-- THIS IS THE FIX
          .order("knowledge_level", { ascending: true }); // Ensure topics are in order
        if (skillMapError || !mappings || mappings.length === 0) {
          console.warn(
            `[WARN] No skill_module_mapping found for skill_id=${skill.id} at or above level=${userLevel}`
          );
          continue;
        }

        // Flatten all the topic lists from all future levels
        const topicLists = mappings.map((m) => m.topic_ids_list);
        allTopicIdsForRoadmap.push(...topicLists.flat());
      }

      // 4. Fetch all topics for the entire roadmap
      if (allTopicIdsForRoadmap.length > 0) {
        const { data: topics, error: topicsError } = await supabase
          .from("topics")
          .select("id, title, topic_code, auto_complete")
          .in("id", allTopicIdsForRoadmap);

        if (topicsError) throw topicsError;

        // Re-sort the fetched topics to match the order from the mapping
        topicsToProcess = allTopicIdsForRoadmap
          .map((id) => topics?.find((t) => t.id === id))
          .filter(Boolean) as TopicInfo[];
      }
    }

    console.log(
      `[LOG] Total topics generated for roadmap: ${topicsToProcess.length}`
    );
    // --- FIX 1B: Assign the final list of IDs ---
    finalRoadmapTopicIds = topicsToProcess.map((topic) => topic.id);

    //
    // STEP 4: Clear old roadmap (from Phase 1 table) and save progress
    //
    // --- Get existing completed topics BEFORE deleting roadmap ---
    const { data: existingProgress } = await supabase
      .from("user_topic_progress")
      .select("topic_id")
      .eq("user_id", user.id);
    const completedTopicIds = new Set(
      existingProgress?.map((p) => p.topic_id) || []
    );

    // --- Delete existing roadmap ---
    console.log(`[LOG] Deleting existing roadmap for user ${user.id}`);
    await supabase.from("user_roadmap_topics").delete().eq("user_id", user.id);

    // --- Prepare and insert new roadmap and progress data ---
    const roadmapToInsert = topicsToProcess.map((topic, index) => ({
      user_id: user.id,
      topic_id: topic.id,
      sequence: index + 1,
      status: topic.auto_complete ? "completed" : "not_started",
    }));

    if (roadmapToInsert.length > 0) {
      // Insert roadmap
      await supabase.from("user_roadmap_topics").insert(roadmapToInsert);

      // Insert progress for new auto-completed topics
      const newProgressToInsert = topicsToProcess
        .filter(
          (topic) => topic.auto_complete && !completedTopicIds.has(topic.id)
        )
        .map((topic) => ({
          user_id: user.id,
          topic_id: topic.id,
          level: "completed",
          assignment_completed: true,
        }));

      if (newProgressToInsert.length > 0) {
        await supabase.from("user_topic_progress").upsert(newProgressToInsert);
      }
    }

    //
    // STEP 5: Create Enrollment and Update Profile
    //

    // 1. Create the new enrollment record
    console.log(`[LOG] Creating new user_enrollments record...`);
    const { data: newEnrollment, error: enrollmentError } = await supabase
      .from("user_enrollments")
      .insert({
        user_id: user.id,
        path_id: pathId,
        is_active: true,
        knowledge_levels: knowledgeLevels, // Save the JSONB
        path_xp: 0, // Start with 0 XP for this new path
        // --- FIX 1C: This is the critical fix for your error ---
        roadmap_topics: finalRoadmapTopicIds,
        // --- END OF FIX ---
      })
      .select("id")
      .single();

    if (enrollmentError || !newEnrollment) {
      console.error(
        "[ERROR] Failed to create user enrollment:",
        enrollmentError
      );
      throw enrollmentError;
    }

    console.log(`[LOG] New enrollment created with ID: ${newEnrollment.id}`);

    // 2. Set all other enrollments for this user to inactive
    await supabase
      .from("user_enrollments")
      .update({ is_active: false })
      .eq("user_id", user.id)
      .neq("id", newEnrollment.id);

    // 3. Update the user's profile
    console.log(`[LOG] Updating profile ${user.id}...`);
    const { error: profileUpdateError } = await supabase
      .from("profiles")
      .update({
        learning_style: learningStyle,
        active_enrollment_id: newEnrollment.id, // <-- Keep this
        // --- FIX 2: Add this to match the CourseSwitcher logic ---
        active_course_id: pathId,
        // --- END OF FIX ---
        // Also update legacy columns for partial compatibility (optional)
        knowledge_level: knowledgeLevels.level
          ? String(knowledgeLevels.level)
          : null,
        primary_goal: primaryGoal,
      })
      .eq("id", user.id);

    if (profileUpdateError) {
      console.error("[ERROR] Failed to update profile:", profileUpdateError);
      // Log it but don't fail the request, enrollment was the critical part
    }

    revalidatePath("/(app)", "layout"); // Revalidate the whole app layout

    return NextResponse.json({
      message: "Roadmap generated successfully!",
      redirectUrl: "/view-roadmap", // Send user to the roadmap/schedule page
    });
  } catch (error) {
    console.error(
      "An unexpected server error occurred during onboarding:",
      error
    );
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return NextResponse.json(
      { error: `An unexpected error occurred: ${errorMessage}` },
      { status: 500 }
    );
  }
}