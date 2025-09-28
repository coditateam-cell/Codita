// src/components/learn/CodeEditor.tsx
'use client';

import Editor, { OnChange } from '@monaco-editor/react';
import { useRef } from 'react';

interface CodeEditorProps {
  initialCode: string;
  onChange: OnChange;
}

export default function CodeEditor({ initialCode, onChange }: CodeEditorProps) {
  const editorRef = useRef(null);

  function handleEditorDidMount(editor: any) {
    editorRef.current = editor;
  }

  return (
    <div className="rounded-md border border-gray-300 overflow-hidden">
      <Editor
        height="300px"
        language="python"
        theme="vs-dark"
        defaultValue={initialCode}
        onChange={onChange}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
}