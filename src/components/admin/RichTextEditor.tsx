// src/components/admin/RichTextEditor.tsx (Updated)
'use client';

import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import {TextStyle} from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Bold, Highlighter, List, ListOrdered } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Toolbar component for the editor
const Toolbar = ({ editor, variant }: { editor: Editor | null, variant: 'full' | 'simple' }) => {
  if (!editor) return null;

  const handleTextStyleChange = (value: string) => {
    if (value === 'paragraph') {
      editor.chain().focus().setParagraph().run();
    } else {
      const level = parseInt(value.replace('h', '')) as 1 | 2 | 3 | 4;
      editor.chain().focus().toggleHeading({ level }).run();
    }
  };

  const currentStyle = () => {
    if (editor.isActive('heading', { level: 1 })) return 'h1';
    if (editor.isActive('heading', { level: 2 })) return 'h2';
    if (editor.isActive('heading', { level: 3 })) return 'h3';
    if (editor.isActive('heading', { level: 4 })) return 'h4';
    return 'paragraph';
  };

  return (
    <div className="border border-input rounded-t-md p-2 flex items-center gap-2 flex-wrap">
      {variant === 'full' && (
        <>
          <Select value={currentStyle()} onValueChange={handleTextStyleChange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Text Style" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paragraph">Paragraph</SelectItem>
              <SelectItem value="h1">Heading 1</SelectItem>
              <SelectItem value="h2">Heading 2</SelectItem>
              <SelectItem value="h3">Heading 3</SelectItem>
              <SelectItem value="h4">Heading 4</SelectItem>
            </SelectContent>
          </Select>
          <div className="h-6 border-l mx-2"></div>
        </>
      )}

      <input
        type="color"
        onInput={event => editor.chain().focus().setColor((event.target as HTMLInputElement).value).run()}
        value={editor.getAttributes('textStyle').color || '#000000'}
        className="w-8 h-8 p-1 border rounded bg-transparent"
        title="Set text color"
      />
      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
        size="icon"
        title="Bold"
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        onClick={() => editor.chain().focus().toggleHighlight({ color: '#FFF3A3' }).run()}
        variant={editor.isActive('highlight') ? 'secondary' : 'ghost'}
        size="icon"
        title="Highlight"
      >
        <Highlighter className="h-4 w-4" />
      </Button>
      
      {variant === 'full' && (
        <>
          <div className="h-6 border-l mx-2"></div>
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
            size="icon"
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'}
            size="icon"
            title="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
};


// The main editor component
interface RichTextEditorProps {
  content: string;
  onChange: (richText: string) => void;
  variant?: 'full' | 'simple';
}

export default function RichTextEditor({ content, onChange, variant = 'full' }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure(),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose dark:prose-invert min-h-[250px] w-full rounded-b-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
      },
    },
    immediatelyRender: false,
  });

  return (
    <div>
      <Toolbar editor={editor} variant={variant} />
      <EditorContent editor={editor} />
    </div>
  );
}