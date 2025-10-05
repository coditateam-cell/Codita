// src/app/api/admin/upload/route.ts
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
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
        }

        // Create a unique file name
        const fileName = `${Date.now()}-${file.name}`;

        // Upload the file to the 'content-images' bucket
        const { data: uploadData, error: uploadError } = await supabase.storage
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

    } catch (error: any) {
        console.error('Upload API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}