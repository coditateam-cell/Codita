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
    const { data: { user } } = await supabase.auth.getUser(); // Simplified for debugging
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 401 });
    
    const { knowledge_level, primary_goal } = await request.json();
    console.log(`[LOG] Received Choices: knowledge_level=${knowledge_level}, primary_goal=${primary_goal}`);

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
      .select("id, title, topic_code") // Fetch more data for debugging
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

    console.log(`[FINAL LOG] Data to insert:`, JSON.stringify(roadmapToInsert, null, 2));

    if (roadmapToInsert.length === 0) {
      console.error("[FATAL] No topics to insert. The process will stop here but return 200 to avoid breaking the flow.");
      // In a real app, you might want a different error here, but for now this shows the problem.
      return NextResponse.json({ message: "Onboarding complete, but no topics were generated." });
    }

    //
    // STEP 5: Insert and update (This part is likely fine but we leave it)
    //
    await supabase.from("user_roadmap_topics").insert(roadmapToInsert);
    await supabase.from("profiles").update({ knowledge_level, primary_goal }).eq("id", user.id);
    
    revalidatePath('/roadmap');
    return NextResponse.json({ message: "Onboarding complete, roadmap generated successfully!" });

  } catch (error) {
    console.error("An unexpected server error occurred:", error);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}