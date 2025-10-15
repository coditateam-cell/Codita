// src/components/layout/HorizontalTabs.tsx (Corrected)
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

const defaultLearnHref = '/learn';
// 1. Define all routes that belong to the Dashboard section
const dashboardRoutes = ['/dashboard', '/daily-goal', '/progress', '/roadmap', '/analytics'];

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
    { href: '/dashboard', label: 'Dashboard' }, // Changed href to /dashboard for clarity
    { href: learnHref, label: 'Learn' },
    { href: '/practice', label: 'Practice' },
    { href: '/saved', label: 'Saved' },
    { href: '/leaderboard', label: 'Leaderboard' },
    { href: '/test', label: 'Test' },
  ];

  return (
    <div className="w-full border-b bg-white dark:bg-gray-950/50">
      <nav className="flex items-center space-x-1 px-6">
        {navLinks.map((link) => {
          let isActive = false;
          // --- THIS IS THE CORRECTED LOGIC ---
          if (link.label === 'Dashboard') {
            // The Dashboard tab is active if the current path is one of the dashboard routes.
            isActive = dashboardRoutes.includes(pathname);
          } else {
            // For all other tabs, the original logic works well.
            isActive = pathname.startsWith(link.href);
          }
          // --- END OF CORRECTED LOGIC ---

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