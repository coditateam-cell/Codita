// src/components/learn/ContentBlockRenderer.tsx (Updated)
'use client';

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Define the types for our block data
type ContentBlock = {
  id: string;
  block_type: 'text' | 'code' | 'table';
  block_data: any;
};

export default function ContentBlockRenderer({ block }: { block: ContentBlock }) {
  switch (block.block_type) {
    case 'text':
      // --- CHANGE IS HERE ---
      case 'text':
      // This tells React to parse the string as HTML
      return <div dangerouslySetInnerHTML={{ __html: block.block_data.content }} />;

    case 'code':
      // ... (rest of the component is the same)
      return (
        <div className="my-6 rounded-3xl overflow-hidden">
  <div className="rounded-3xl overflow-hidden">
    <SyntaxHighlighter
      language={block.block_data.language}
      style={materialDark}
      customStyle={{ margin: 0, borderRadius: '0' }} // remove inline radius
    >
      {block.block_data.code}
    </SyntaxHighlighter>
  </div>
</div>
      );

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

    default:
      return null;
  }
}