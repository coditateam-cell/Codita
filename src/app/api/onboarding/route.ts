import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // Step 1: Manually get the token from the Authorization header
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: "Authorization header missing or malformed" }, { status: 401 });
    }
    const jwt = authHeader.split(' ')[1];

    // Initialize the Supabase client
    const supabase = await createServer();
    
    // Step 2: Pass the JWT directly to getUser() to validate it
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);

    if (userError || !user) {
      console.error("Supabase auth error:", userError);
      return NextResponse.json({ error: "Invalid token or user not found" }, { status: 401 });
    }
    
    // --- The rest of your logic remains exactly the same ---
    
    const { knowledge_level, primary_goal, learning_style } = await request.json();

    const { data: mapping, error: mappingError } = await supabase
      .from("roadmap_mapping")
      .select("topic_codes")
      .eq("knowledge_level", knowledge_level)
      .eq("goal_code", primary_goal)
      .single();

    if (mappingError || !mapping) {
      console.error("Mapping Error:", mappingError);
      return NextResponse.json({ error: "Roadmap for this selection not found." }, { status: 404 });
    }

    const { topic_codes } = mapping;

    const { data: topics, error: topicsError } = await supabase
      .from("topics")
      .select("id")
      .in("topic_code", topic_codes);

    if (topicsError || !topics) {
      console.error("Topics Error:", topicsError);
      return NextResponse.json({ error: "Could not fetch topics." }, { status: 500 });
    }

    const roadmapToInsert = topics.map((topic, index) => ({
      user_id: user.id,
      topic_id: topic.id,
      sequence: index + 1,
      status: 'not_started'
    }));
    
    const { error: insertError } = await supabase
      .from("user_roadmap_topics")
      .insert(roadmapToInsert);

    if (insertError) {
      console.error("Insert Error:", insertError);
      return NextResponse.json({ error: "Failed to save user roadmap." }, { status: 500 });
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        knowledge_level: knowledge_level,
        primary_goal: primary_goal,
        learning_style: learning_style,
      })
      .eq("id", user.id);

    if (profileError) {
      console.error("Profile Update Error:", profileError);
    }

    return NextResponse.json({ message: "Onboarding complete, roadmap generated successfully!" });

  } catch (error) {
    console.error("Server Error:", error);
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}