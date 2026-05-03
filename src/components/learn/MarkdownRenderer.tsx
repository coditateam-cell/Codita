// src/components/learn/MarkdownRenderer.tsx
'use client';

import { useState, useEffect } from 'react';
import { remark } from 'remark';
import remarkHtml from 'remark-html';

export default function MarkdownRenderer({ content }: { content: string }) {
  const [html, setHtml] = useState('');

  useEffect(() => {
    const processMarkdown = async () => {
      try {
        // Use remark to convert markdown to HTML
        const file = await remark()
          .use(remarkHtml)
          .process(content);
        
        setHtml(String(file));
      } catch (error) {
        console.error("Markdown processing failed:", error);
        // Fallback: just show the raw content if parsing fails
        setHtml(`<p>${content}</p>`);
      }
    };

    processMarkdown();
  }, [content]);

  // --- FORCE COLORS ---
  // I added specific text color classes (text-gray-800 dark:text-gray-200) 
  // to ensure visibility even if the prose plugin fails.
  return (
    <div
      className="prose prose-lg dark:prose-invert max-w-none text-gray-800 dark:text-gray-200"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}