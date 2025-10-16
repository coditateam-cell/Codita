// src/components/dashboard/DashboardSidebar.tsx (Corrected)
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Calendar, LayoutDashboard, LineChart, Target } from 'lucide-react';

const sidebarNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/daily-goal', icon: Target, label: 'Daily Goal Tracking' },
  { href: '/progress', icon: LineChart, label: 'Progress Overview' },
  { href: '/roadmap', icon: Calendar, label: 'Roadmap' },
  { href: '/analytics', icon: BookOpen, label: 'Personalized Analytics' },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const dashboardRoutes = ['/dashboard', '/daily-goal', '/progress', '/roadmap', '/analytics'];

  return (
    // FIX 1: Replaced `bg-white` with `bg-muted/30` for a theme-aware background
    <aside className="hidden lg:flex flex-col w-64 border-r bg-muted/30">
      <div className="flex-1 py-6">
        <nav className="grid items-start px-4 text-sm font-medium">
          {sidebarNavItems.map((item) => {
            // FIX 2: Determine if the current item's route is active
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                  isActive
                    ? 'bg-accent text-accent-foreground' // Active state uses accent colors
                    : 'text-muted-foreground hover:text-foreground' // Inactive state uses muted colors
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}