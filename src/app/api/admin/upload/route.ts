// src/app/api/admin/upload/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();

    // Ensure user is authenticated and is an admin
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
        }

        // Create a unique file name to prevent overwriting files with the same name
        const fileName = `${Date.now()}-${file.name}`;

        // Upload the file to the 'content-images' bucket in Supabase Storage.
        // Make sure you have created this bucket and set its policies.
        const { error: uploadError } = await supabase.storage
            .from('content-images')
            .upload(fileName, file);

        if (uploadError) {
            throw uploadError;
        }

        // Get the public URL of the uploaded file
        const { data: urlData } = supabase.storage
            .from('content-images')
            .getPublicUrl(fileName);

        return NextResponse.json({ publicUrl: urlData.publicUrl });

    } catch (error: unknown) { // FIX: Use unknown or Error
        console.error('Upload API Error:', error);
        return NextResponse.json({ error: (error as Error).message || 'An unknown error occurred' }, { status: 500 });
    }
}