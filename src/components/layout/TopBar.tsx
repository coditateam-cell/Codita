// src/components/layout/TopBar.tsx
import React from 'react';

export default function TopBar() {
  return (
    <header className="h-16 w-full bg-white border-b flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-6">
        {/* Logo */}
        <div className="font-bold text-xl text-gray-800">
          Mentora [cite: 84]
        </div>

        {/* Progress Bar Placeholder */}
        <div className="w-64 h-2 bg-gray-200 rounded-full hidden md:block">
           <div className="w-1/4 h-full bg-blue-500 rounded-full"></div> 
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {/* Search Bar Placeholder */}
        <div className="hidden sm:block">
            <input 
              type="text" 
              placeholder="Search topics, questions..." 
              className="px-3 py-1.5 border rounded-md text-sm"
            />
        </div>

        {/* Profile Icon Placeholder */}
        <div className="w-10 h-10 bg-gray-300 rounded-full">
          {/* We will add an avatar image here later */}
        </div>
      </div>
    </header>
  );
}