// src/components/layout/HorizontalTabs.tsx (Updated)
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const defaultLearnHref = '/learn';

export default function HorizontalTabs() {
  const pathname = usePathname();
  const [learnHref, setLearnHref] = useState(defaultLearnHref);

  useEffect(() => {
    if (pathname.startsWith('/learn/')) {
        setLearnHref(pathname);
    } else {
        const lastVisitedTopicId = localStorage.getItem('lastVisitedTopicId');
        if (lastVisitedTopicId) {
            setLearnHref(`/learn/${lastVisitedTopicId}`);
        } else {
            setLearnHref(defaultLearnHref);
        }
    }
  }, [pathname]);

  const navLinks = [
    { href: '/', label: 'Dashboard' },
    { href: learnHref, label: 'Learn' },
    { href: '/practice', label: 'Practice' },
    { href: '/saved', label: 'Saved' },
    // --- ADD THIS LINE ---
    { href: '/leaderboard', label: 'Leaderboard' },
    // ---------------------
    { href: '/test', label: 'Test' },
  ];

  return (
    <div className="w-full border-b bg-white dark:bg-gray-950/50">
      <nav className="flex items-center space-x-1 px-6">
        {navLinks.map((link) => {
          // Updated isActive logic to handle the new leaderboard link correctly
          const isActive = (link.href === '/' && pathname === '/') || (link.href !== '/' && pathname.startsWith(link.href));

          return (
            <Link
              key={link.label}
              href={link.href}
              className={`px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}