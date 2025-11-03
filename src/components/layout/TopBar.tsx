// src/components/layout/TopBar.tsx (Updated with new logo)
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProfileDropdown from '../auth/ProfileDropdown';
import UserProgressBar from './UserProgressBar';
import NotificationBell from './NotificationBell';
import GlobalSearch from './GlobalSearch';
import UserXP from './UserXP';
import { CourseSwitcher } from './CourseSwitcher';

export default function TopBar() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b bg-white px-6 dark:bg-gray-950 dark:border-gray-800">
      <div className="flex flex-shrink-0 items-center gap-8">
        
        <Link href="/" className="flex items-center gap-3 text-xl font-bold text-gray-800 dark:text-gray-200">
            {/* --- THE ONLY CHANGE IS HERE --- */}
            <Image 
              src="/logo.png" // Use the path from the public folder
              alt="Codita Logo" 
              width={36} 
              height={36} 
              className="rounded-md"
            />
            {/* --- END OF CHANGE --- */}
            <span>Codita</span>
        </Link>
        <CourseSwitcher />

        <UserProgressBar />
      </div>

      <div className="flex items-center gap-2">
        <div id="global-search" className="w-64">
            <GlobalSearch />
        </div>
        <NotificationBell />
        <UserXP />
        <ProfileDropdown />
      </div>
    </header>
  );
}