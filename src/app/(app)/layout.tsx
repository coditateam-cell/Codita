// src/app/(app)/layout.tsx
import TopBar from '@/components/layout/TopBar';
import HorizontalTabs from '@/components/layout/HorizontalTabs';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <HorizontalTabs />
      <div className="flex-1">{children}</div>
    </div>
  );
}