// src/app/api/admin/import-markdown/route.ts
import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Node } from 'unist';
// Helper function to convert a Markdown AST node to a Supabase content_block
// FIX: Use Node or unknown type
function nodeToContentBlock(node: Node | unknown, topic_id: string, order_number: number, learning_style: string) {
    // FIX: Add type checks
    if (typeof node !== 'object' || node === null || !('type' in node)) return null;

    if (node.type === 'paragraph' && 'children' in node && Array.isArray(node.children)) {
        // FIX: Add checks for child properties
        const textContent = node.children.map((child: unknown) =>
            (typeof child === 'object' && child !== null && 'value' in child && typeof child.value === 'string') ? child.value : ''
        ).join('');
        return { block_data: { content: `<p>${textContent}</p>` } /* ... */ };
    }

    if (node.type === 'code' && 'lang' in node && 'value' in node) {
        return {
            topic_id,
            block_type: 'code',
            block_data: { language: typeof node.lang === 'string' ? node.lang : 'python', code: typeof node.value === 'string' ? node.value : '' },
            order_number,
            learning_style,
        };
    }

    if (node.type === 'table' && 'children' in node && Array.isArray(node.children)) {
         // FIX: Add more robust checks for table structure
         const headerRow = node.children[0];
         const bodyRows = node.children.slice(1);

         const headers = (typeof headerRow === 'object' && headerRow !== null && 'children' in headerRow && Array.isArray(headerRow.children))
             ? headerRow.children.map((cell: unknown) =>
                 (typeof cell === 'object' && cell !== null && 'children' in cell && Array.isArray(cell.children) && cell.children[0] && typeof cell.children[0] === 'object' && cell.children[0] !== null && 'value' in cell.children[0]) ? String(cell.children[0].value) : ''
               )
             : [];

         const rows = bodyRows.map((row: unknown) =>
             (typeof row === 'object' && row !== null && 'children' in row && Array.isArray(row.children))
                 ? row.children.map((cell: unknown) =>
                     (typeof cell === 'object' && cell !== null && 'children' in cell && Array.isArray(cell.children) && cell.children[0] && typeof cell.children[0] === 'object' && cell.children[0] !== null && 'value' in cell.children[0]) ? String(cell.children[0].value) : ''
                   )
                 : []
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