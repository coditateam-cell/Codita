// src/app/api/profile/route.ts (Updated)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response('Unauthorized', { status: 401 });

  // Only accept the fields that can be changed
  const {
    fullName,
    username,
    learningStyle
  } = await request.json();

  // FIX: Use a more specific index signature, assuming string values
  const profileDataToUpdate: { [key: string]: string } = {};
  if (fullName) profileDataToUpdate.full_name = fullName;
  if (username) profileDataToUpdate.username = username;
  if (learningStyle) profileDataToUpdate.learning_style = learningStyle;

  if (Object.keys(profileDataToUpdate).length === 0) {
      return NextResponse.json({ message: 'No changes detected.' });
  }

  const { error } = await supabase
    .from('profiles')
    .update(profileDataToUpdate)
    .eq('id', user.id);
  
  if (error) {
    if (error.code === '23505' && error.message.includes('username')) {
        return NextResponse.json({ error: 'This username is already taken.' }, { status: 409 });
    }
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Profile updated successfully' });
}