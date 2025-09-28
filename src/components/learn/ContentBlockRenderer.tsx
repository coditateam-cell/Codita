// src/components/learn/ContentBlockRenderer.tsx
'use client';

import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { materialDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Define the types for our block data
type ContentBlock = {
  id: string;
  block_type: 'text' | 'code';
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

    default:
      return null;
  }
}