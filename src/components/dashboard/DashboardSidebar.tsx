// src/components/dashboard/DashboardSidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Calendar, LayoutDashboard, LineChart, Target } from 'lucide-react';

const sidebarNavItems = [
  { href: '/', icon: LayoutDashboard, label: 'Overview' },
  { href: '/daily-goal', icon: Target, label: 'Daily Goal Tracking' },
  { href: '/progress', icon: LineChart, label: 'Progress Overview' },
  { href: '/roadmap', icon: Calendar, label: 'Roadmap' },
  { href: '/analytics', icon: BookOpen, label: 'Personalized Analytics' },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r bg-white">
      <div className="flex-1 py-6">
        <nav className="grid items-start px-4 text-sm font-medium">
          {sidebarNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-gray-900 ${
                pathname === item.href
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-500'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}