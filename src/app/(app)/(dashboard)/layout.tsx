// app/(dashboard)/layout.tsx (Reverted)
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-full">
      <DashboardSidebar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}