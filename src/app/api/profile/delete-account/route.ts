// src/app/api/profile/delete-account/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Use DELETE as the HTTP method for a deletion action
export async function DELETE() { // FIX: Prefix unused variable
  const supabase = await createServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Call the secure database function
  const { error } = await supabase.rpc('delete_user_account');

  if (error) {
    console.error('Error deleting user account:', error);
    return NextResponse.json({ error: 'Failed to delete account.' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Account deleted successfully.' });
}