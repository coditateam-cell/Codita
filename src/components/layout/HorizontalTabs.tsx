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
    // If the user is currently on a specific topic page, make the tab link to it
    if (pathname.startsWith('/learn/')) {
        setLearnHref(pathname);
    } else {
        // Otherwise, try to get the last visited topic from storage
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
    { href: '/test', label: 'Test' },
  ];

  return (
    <div className="w-full border-b bg-white">
      <nav className="flex items-center space-x-1 px-6">
        {navLinks.map((link) => {
          const isActive = pathname.startsWith(link.href) && (link.href !== '/' || pathname === '/');

          return (
            <Link
              key={link.label}
              href={link.href}
              className={`px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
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