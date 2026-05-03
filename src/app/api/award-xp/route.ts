// src/app/api/award-xp/route.ts
import { createServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // --- START MODIFICATION ---

  // 1. Fetch user's profile to get their active enrollment
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('active_enrollment_id')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json(
      { error: "User profile not found." },
      { status: 404 }
    );
  }

  if (!profile.active_enrollment_id) {
    return NextResponse.json(
      { error: "User has no active enrollment. Cannot award course XP." },
      { status: 400 }
    );
  }

  const { topicId, xpAmount } = await request.json();

  if (!topicId || !xpAmount) {
    return NextResponse.json(
      { error: "Missing topicId or xpAmount" },
      { status: 400 }
    );
  }

  try {
    // 2. Call SQL function with the new parameter
    const { data, error } = await supabase
      .rpc('award_xp_for_topic', {
        user_id_input: user.id,
        topic_id_input: topicId,
        xp_amount_input: xpAmount,
        // Add the new parameter for the SQL function
        active_enrollment_id_input: profile.active_enrollment_id 
      });

    // --- END MODIFICATION ---

    if (error) {
      console.error("Error calling award_xp_for_topic:", error);
      throw new Error(error.message);
    }

    return NextResponse.json(data);

  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}