// src/app/(app)/learn/layout.tsx (Simplified)
import React from 'react';

export default function LearnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // This layout now ONLY provides the structure.
  // All data fetching is handled by the client component inside the page.
  return (
    <div className="flex flex-1">
      {children}
    </div>
  );
}