// src/app/(onboarding)/layout.tsx (Corrected)
import { Toaster } from '@/components/ui/sonner';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // This main element will now handle centering for all onboarding pages.
    <main className="flex min-h-screen w-full items-center justify-center bg-muted/30 p-4">
      <Toaster richColors />
      {children}
    </main>
  );
}