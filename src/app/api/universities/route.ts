// src/app/api/universities/route.ts (Add sorting)
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = await createServer();

  try {
    // Fetch all verified universities first
    const { data: allUniversities, error } = await supabase
      .from('universities')
      .select('id, name')
      .eq('is_verified', true)
      .order('name', { ascending: true }); // Initial alphabetical sort

    if (error) {
      throw error;
    }

    // --- NEW: Sorting Logic ---
    let sortedUniversities = allUniversities || [];
    const otherOption = sortedUniversities.find(u => u.name === 'Other');
    const noneOption = sortedUniversities.find(u => u.name === 'NONE');

    // Filter out 'Other' and 'None' from the main list
    sortedUniversities = sortedUniversities.filter(u => u.name !== 'Other' && u.name !== 'NONE');

    // Prepend 'Other' and 'None' if they exist
    const finalSortedList = [];
    if (otherOption) finalSortedList.push(otherOption);
    if (noneOption) finalSortedList.push(noneOption);

    // Add the rest of the sorted universities
    finalSortedList.push(...sortedUniversities);
    // --- END NEW ---

    return NextResponse.json(finalSortedList); // Return the re-sorted list

  } catch (error: unknown) {
    console.error('Error fetching universities:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: `Failed to fetch universities: ${message}` }, { status: 500 });
  }
}