// src/components/layout/MainLayout.tsx (Updated)
import React from 'react';
import TopBar from './TopBar'; // Import the new TopBar component

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <TopBar /> {/* Use the TopBar component here */}

      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}