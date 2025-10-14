// src/components/layout/TopBar.tsx (Updated)
import React from 'react';
import ProfileDropdown from '../auth/ProfileDropdown';
import UserProgressBar from './UserProgressBar'; // Import the new component

export default function TopBar() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b bg-white px-6 dark:bg-gray-950 dark:border-gray-800">
      <div className="flex items-center gap-6">
        <div className="text-xl font-bold text-gray-800 dark:text-gray-200">
          Codita
        </div>

        {/* --- THIS IS THE FIX --- */}
        <UserProgressBar />
        {/* --- END OF FIX --- */}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:block">
          <input
            type="text"
            placeholder="Search topics, questions..."
            className="rounded-md border bg-transparent px-3 py-1.5 text-sm"
          />
        </div>
        <ProfileDropdown />
      </div>
    </header>
  );
}