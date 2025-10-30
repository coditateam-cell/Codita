'use client';

import { MoonStar, SunMedium, Sparkles } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  // FIX: Define 'order' as a string array to allow 'indexOf'
  // to accept the 'theme' variable (which can be 'system', etc.)
  const order: string[] = ['light', 'dark', 'neon'];
  // Remove 'as any' cast
  const idx = order.indexOf(theme ?? 'light');

  const next = () => {
    const nextTheme = order[(idx + 1) % order.length];
    setTheme(nextTheme);
  };

  const icon = theme === 'dark' ? (
    <MoonStar className="h-4 w-4" />
  ) : theme === 'neon' ? (
    <Sparkles className="h-4 w-4" />
  ) : (
    <SunMedium className="h-4 w-4" />
  );

  return (
    <button
      aria-label="Toggle theme"
      onClick={next}
      className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm hover:shadow-sm transition-colors"
    >
      {icon}
      <span className="capitalize">{theme}</span>
    </button>
  );
}