// src/app/api/complete-profile/route.ts (Populate university name)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { username, university_id, otherUniversityName } = await request.json();

  if (!username || username.length < 3) {
    return NextResponse.json({ error: 'Username must be at least 3 characters long.' }, { status: 400 });
  }

  // Allow university_id to be null (e.g., for "None" or "Other")
  // Just ensure username is present
  if (university_id && otherUniversityName) {
     return NextResponse.json({ error: 'Cannot select a university and provide an "Other" name simultaneously.' }, { status: 400 });
  }

  // --- NEW: Determine university name ---
  let universityName: string | null = null;
  if (otherUniversityName) {
      universityName = "Other"; // Keep placeholder name if 'Other' is specified
  } else if (university_id) {
      // Fetch the name corresponding to the ID
      const { data: uniData, error: uniError } = await supabase
          .from('universities')
          .select('name')
          .eq('id', university_id)
          .single();

      if (uniError || !uniData) {
          console.error(`Error fetching university name for ID ${university_id}:`, uniError);
          // Handle case where ID might be invalid, maybe default or return error
          // If the ID corresponds to "None", uniData.name will be "None"
          universityName = null; // Or handle as an error if ID *must* exist
      } else {
          // If the fetched name is "None", store null, otherwise store the name
          universityName = uniData.name === 'None' ? null : uniData.name;
      }
  }
  // If neither university_id nor otherUniversityName is provided, universityName remains null.
  // --- END NEW ---


  // Prepare data for Supabase update, now including the university name
  const profileUpdateData: {
      username: string;
      university_id: string | null;
      pending_university_name: string | null;
      university: string | null; // Add the name column
  } = {
      username: username,
      university_id: otherUniversityName ? null : university_id, // Null if 'Other'
      pending_university_name: otherUniversityName ? otherUniversityName.trim() : null,
      university: universityName, // Use the determined name
  };

  console.log(`[API] Updating profile ${user.id} with:`, profileUpdateData);

  // Update the user's profile
  const { error } = await supabase
    .from('profiles')
    .update(profileUpdateData)
    .eq('id', user.id);

  // ... (rest of error handling remains the same) ...
    if (error) {
    if (error.code === '23505' && error.message.includes('username')) {
      return NextResponse.json({ error: 'This username is already taken.' }, { status: 409 });
    }
    if (error.code === '23503' && error.message.includes('university_id')) {
        return NextResponse.json({ error: 'Invalid university selected.' }, { status: 400 });
    }
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }


  return NextResponse.json({ message: 'Profile completed successfully!' });
}