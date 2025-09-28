// src/app/layout.tsx (Corrected)
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import TopBar from '@/components/layout/TopBar';
import HorizontalTabs from '@/components/layout/HorizontalTabs';
import { createServer } from '@/lib/supabase/server';
import { ThemeProvider } from '@/components/providers/ThemeProvider'; // Correct import

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Mentora',
  description: 'Your personalized AI learning platform',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  // ... (the self-healing profile logic remains the same)

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50/50 dark:bg-gray-900`}>
        {/* Simplified ThemeProvider usage */}
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <TopBar />
            <HorizontalTabs />
            <div className="flex-1">{children}</div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}