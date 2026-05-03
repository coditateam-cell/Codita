// src/components/learn/CodeEditor.tsx
'use client';
import Editor, { OnChange } from '@monaco-editor/react'; // Import loader
import type * as monacoEditor from 'monaco-editor'; // Import monaco types
import { useRef } from 'react';

interface CodeEditorProps {
  initialCode: string;
  onChange: OnChange;
  language?: string;
  height?: string;
}

// Ensure monaco is loaded - useful in some environments
// loader.init().then(monaco => { /* ... potentially configure monaco ... */ });

export default function CodeEditor({
  initialCode,
  onChange,
  language = "python", // <-- ADD THIS
}: CodeEditorProps) {
  const editorRef = useRef<monacoEditor.editor.IStandaloneCodeEditor | null>(null);


  // FIX: Use specific type from monaco-editor
  function handleEditorDidMount(editor: monacoEditor.editor.IStandaloneCodeEditor) {
    editorRef.current = editor;
  }

  return (
    <div className="rounded-md border border-gray-300 overflow-hidden h-full">
      <Editor
        height="100%"
        language={language}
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