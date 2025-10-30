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
    // Removed background and padding to prevent white borders - let pages handle their own backgrounds
    <div className="min-h-screen w-full relative">
      <Toaster richColors />

      {/* --- ADDED BRANDING HEADER --- */}
      {/* --- THIS HEADER ADDS BRANDING TO TOP-LEFT OF THE PAGE --- */}
      <header className="absolute top-4 left-4 flex items-center gap-2 z-20">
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

      {/* Children (the specific onboarding step) will handle their own full-screen layouts */}
      {children}
    </div>
  );
}