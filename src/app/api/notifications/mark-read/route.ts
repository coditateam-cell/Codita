// src/app/api/notifications/mark-read/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { notificationId } = await request.json();

  let query = supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', user.id)
    .eq('is_read', false); // Only update unread notifications

  // If a specific notificationId is provided, update only that one.
  // Otherwise, update all for the user.
  if (notificationId) {
    query = query.eq('id', notificationId);
  }

  const { error } = await query;

  if (error) {
    console.error('Error marking notifications as read:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Notifications marked as read.' });
}