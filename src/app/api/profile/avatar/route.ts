// src/app/api/profile/avatar/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('avatar') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    // Use the user's ID as the folder and a consistent file name.
    // This makes it easy to find and overwrite, and works with our security policies.
    const filePath = `${user.id}/avatar.png`;

    // Upload the file to the 'avatars' bucket, upserting if it already exists.
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) throw uploadError;

    // Get the public URL of the uploaded file.
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);
      
    // Update the user's profile with the new public URL.
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: `${publicUrl}?t=${new Date().getTime()}` }) // Add timestamp to bust cache
      .eq('id', user.id);

    if (updateError) throw updateError;
      
    return NextResponse.json({ publicUrl });

  } catch (error: unknown) {
    console.error('Avatar Upload API Error:', error);
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) || 'An unknown error occurred' }, { status: 500 });
  }
}