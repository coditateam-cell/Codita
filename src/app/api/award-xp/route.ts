// src/app/api/award-xp/route.ts
import { createServer } from "@/lib/supabase/server"; // Changed to createServer
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createServer(); // Changed to createServer
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { topicId, xpAmount } = await request.json();

  if (!topicId || !xpAmount) {
    return NextResponse.json(
      { error: "Missing topicId or xpAmount" },
      { status: 400 }
    );
  }

  try {
    // Call our new SQL function
    const { data, error } = await supabase
      .rpc('award_xp_for_topic', {
        user_id_input: user.id,
        topic_id_input: topicId,
        xp_amount_input: xpAmount
      });

    if (error) {
      console.error("Error calling award_xp_for_topic:", error);
      throw new Error(error.message);
    }

    // data now contains { success: true, global_xp_new_total: ..., ... }
    return NextResponse.json(data);

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}