// src/components/layout/HorizontalTabs.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/', label: 'Dashboard' },
  { href: '/learn', label: 'Learn' },
  { href: '/practice', label: 'Practice' },
  { href: '/saved', label: 'Saved' },
  { href: '/test', label: 'Test' },
];

export default function HorizontalTabs() {
  const pathname = usePathname();

  return (
    <div className="w-full border-b bg-white">
      <nav className="flex items-center space-x-1 px-6">
        {navLinks.map((link) => {
          // Check if the current path starts with the link's href
          // This handles active state for nested pages like /learn/[topicId]
          const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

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