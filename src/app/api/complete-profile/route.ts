// src/app/api/complete-profile/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { username, university } = await request.json();

  if (!username || username.length < 3) {
    return NextResponse.json({ error: 'Username must be at least 3 characters long.' }, { status: 400 });
  }

  // Update the user's profile with the new information
  const { error } = await supabase
    .from('profiles')
    .update({ username, university })
    .eq('id', user.id);
  
  // The UNIQUE constraint on the 'username' column will automatically handle duplicates.
  // If the username already exists, Supabase will return an error.
  if (error) {
    if (error.code === '23505') { // Unique violation error code
      return NextResponse.json({ error: 'This username is already taken.' }, { status: 409 });
    }
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Profile completed successfully!' });
}