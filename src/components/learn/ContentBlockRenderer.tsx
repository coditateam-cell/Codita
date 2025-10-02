// src/components/learn/ContentBlockRenderer.tsx (Updated)
'use client';

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Define the types for our block data
type ContentBlock = {
  id: string;
  block_type: 'text' | 'code' | 'table'; // Add 'table' type
  block_data: any;
};

export default function ContentBlockRenderer({ block }: { block: ContentBlock }) {
  switch (block.block_type) {
    case 'text':
      return <p className="my-4 leading-7">{block.block_data.content}</p>;

    case 'code':
      return (
        <div className="my-6 rounded-lg overflow-hidden">
          <SyntaxHighlighter language={block.block_data.language} style={materialDark}>
            {block.block_data.code}
          </SyntaxHighlighter>
        </div>
      );

    // --- NEW: Case for rendering tables ---
    case 'table':
      const { headers, rows } = block.block_data;
      if (!headers || !rows) return null;

      return (
        <div className="my-6 rounded-xl border bg-muted/30 p-2 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b">
                            {headers.map((header: string, index: number) => (
                                <th key={index} className="p-3 text-left font-semibold">{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row: string[], rowIndex: number) => (
                            <tr key={rowIndex} className="border-b last:border-none">
                                {row.map((cell: string, cellIndex: number) => (
                                    <td key={cellIndex} className="p-3">{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      );
    // --- END of new case ---

    default:
      return null;
  }
}