// src/components/dashboard/StatCard.tsx (Upgraded)
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  footer?: string; // NEW: Added optional footer prop
}

export default function StatCard({ title, value, icon: Icon, footer }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {/* NEW: Render the footer if it exists */}
        {footer && (
          <p className="text-xs text-muted-foreground">
            {footer}
          </p>
        )}
        {/* --- END OF UPDATE --- */}
      </CardContent>
    </Card>
  );
}