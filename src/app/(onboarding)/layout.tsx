// src/app/(onboarding)/layout.tsx (Updated with Branding & Gradient)
import { Toaster } from '@/components/ui/sonner';
import Image from 'next/image';
import Link from 'next/link';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Changed background to a gradient and added padding
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-4 relative">
      <Toaster richColors />

      

      {/* --- ADDED BRANDING HEADER --- */}
      {/* --- THIS HEADER ADDS BRANDING TO TOP-LEFT OF THE PAGE --- */}
      <header className="absolute top-4 left-4 flex items-center gap-2 z-10">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-foreground">
              <Image
                src="/logo.png" // Use logo from public folder
                alt="Codita Logo"
                width={50}
                height={50}
                className="rounded-md"
              />
              <span className='text-5xl text-white' >Codita</span>
          </Link>
      </header>
      {/* --- END BRANDING HEADER --- */}

      {/* Children (the specific onboarding step) will be centered by the flex container */}
      {children}
    </div>
  );
}