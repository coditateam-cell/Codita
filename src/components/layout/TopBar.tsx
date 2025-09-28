// src/components/layout/TopBar.tsx
import React from 'react';
import ProfileDropdown from '../auth/ProfileDropdown'; // Import the new ProfileDropdown

export default function TopBar() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b bg-white px-6 dark:bg-gray-950 dark:border-gray-800">
      <div className="flex items-center gap-6">
        {/* Logo */}
        <div className="text-xl font-bold text-gray-800 dark:text-gray-200">
          Mentora
        </div>

        {/* Progress Bar Placeholder */}
        <div className="hidden h-2 w-64 rounded-full bg-gray-200 dark:bg-gray-700 md:block">
          <div className="h-full w-1/4 rounded-full bg-blue-500"></div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search Bar Placeholder */}
        <div className="hidden sm:block">
          <input
            type="text"
            placeholder="Search topics, questions..."
            className="rounded-md border bg-transparent px-3 py-1.5 text-sm"
          />
        </div>

        {/* --- Replace the static profile icon with our dynamic dropdown --- */}
        <ProfileDropdown />
      </div>
    </header>
  );
}