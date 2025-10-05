// src/app/api/admin/import-markdown/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';

// Helper function to convert a Markdown AST node to a Supabase content_block
function nodeToContentBlock(node: any, topic_id: string, order_number: number, learning_style: string) {
    if (node.type === 'paragraph') {
        // We'll join the text content of the paragraph
        const content = node.children.map((child: any) => child.value || '').join('');
        return {
            topic_id,
            block_type: 'text',
            block_data: { content: `<p>${content}</p>` }, // Wrap in <p> tags
            order_number,
            learning_style,
        };
    }

    if (node.type === 'code') {
        return {
            topic_id,
            block_type: 'code',
            block_data: { language: node.lang || 'python', code: node.value },
            order_number,
            learning_style,
        };
    }

    if (node.type === 'table') {
        const headers = node.children[0]?.children.map((cell: any) => cell.children[0]?.value || '') || [];
        const rows = node.children.slice(1).map((row: any) => 
            row.children.map((cell: any) => cell.children[0]?.value || '')
        );
        return {
            topic_id,
            block_type: 'table',
            block_data: { headers, rows },
            order_number,
            learning_style,
        };
    }
    
    // We can add more types like 'heading' later if needed
    return null;
}


export async function POST(request: Request) {
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user!.id).single();

    if (profile?.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { topicId, markdown, learningStyle, startingOrder } = await request.json();

    // Use remark to parse the markdown into an Abstract Syntax Tree (AST)
    const tree = unified().use(remarkParse).use(remarkGfm).parse(markdown);

    const blocksToInsert = tree.children
        .map((node, index) => nodeToContentBlock(node, topicId, startingOrder + index, learningStyle))
        .filter(Boolean); // Filter out any nulls from unsupported node types

    if (blocksToInsert.length === 0) {
        return NextResponse.json({ error: 'No valid content blocks found in the Markdown.' }, { status: 400 });
    }

    // Insert all the generated blocks into the database at once
    const { data, error } = await supabase
        .from('content_blocks')
        .insert(blocksToInsert)
        .select();

    if (error) {
        console.error('Markdown Import Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
}