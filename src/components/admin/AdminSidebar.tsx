// src/components/admin/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  HelpCircle,
  Settings,
  Megaphone,
  TestTube2,
  BookCopy,
  Users,
  Network,
  Languages,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarNavItems = [
  {
    title: "Dashboard",
    href: "/admin",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    title: "--- Content ---",
    isHeader: true,
  },
  {
    title: "Topics (Dusters)",
    href: "/admin/topics",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    title: "Questions",
    href: "/admin/questions",
    icon: <HelpCircle className="h-4 w-4" />,
  },
  {
    title: "Tests",
    href: "/admin/tests",
    icon: <TestTube2 className="h-4 w-4" />,
  },
  {
    title: "--- Courses (Phase 2) ---",
    isHeader: true,
  },
  {
    title: "Languages",
    href: "/admin/languages",
    icon: <Languages className="h-4 w-4" />,
  },
  {
    title: "Career Paths (Stacks)",
    href: "/admin/career-paths",
    icon: <Network className="h-4 w-4" />,
  },
  {
    title: "Skill Modules (Boxes)",
    href: "/admin/skill-modules",
    icon: <BookCopy className="h-4 w-4" />,
  },
  {
    title: "Mappings",
    href: "/admin/mappings",
    icon: <Wrench className="h-4 w-4" />,
  },
  {
    title: "--- System ---",
    isHeader: true,
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: <Users className="h-4 w-4" />,
  },
  {
    title: "Notifications",
    href: "/admin/notifications",
    icon: <Megaphone className="h-4 w-4" />,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2 p-4 pt-6 border-r bg-muted/20 h-full">
      {sidebarNavItems.map((item, index) =>
        item.isHeader ? (
          <h4
            key={index}
            className="text-xs font-semibold tracking-wider text-muted-foreground uppercase mt-4"
          >
            {item.title}
          </h4>
        ) : (
          <Link
            key={index}
            href={item.href || "#"}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted",
              pathname === item.href && "bg-muted text-primary"
            )}
          >
            {item.icon}
            {item.title}
          </Link>
        )
      )}
    </nav>
  );
}