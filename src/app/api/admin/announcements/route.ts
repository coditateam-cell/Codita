// src/app/api/admin/announcements/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();

  // 1. Authenticate the user and check for admin role
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 2. Get data from the request
  const { title, body, link_href } = await request.json();

  if (!title || !body) {
    return NextResponse.json({ error: 'Title and body are required.' }, { status: 400 });
  }

  // 3. Insert into the 'announcements' table
  const { error } = await supabase
    .from('announcements')
    .insert({
      title,
      body,
      link_href: link_href || null,
      sent_by: user.id,
    });

  if (error) {
    console.error('Error creating announcement:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  // The database trigger will automatically handle distributing the notification to all users.
  return NextResponse.json({ message: 'Announcement created successfully.' });
}