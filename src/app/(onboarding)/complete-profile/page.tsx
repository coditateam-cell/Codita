// src/app/(onboarding)/complete-profile/page.tsx (Add BG Image Here)
'use client';
import CompleteProfileForm from '@/components/onboarding/CompleteProfileForm';

export default function CompleteProfilePage() {
    
    return (
        
        // Add a relative container to position the background within
        // Use 'isolate' to create a stacking context
        // Ensure it takes necessary space but relies on layout for centering
        <div className="relative isolate w-full max-w-md">

             {/* --- ADD BACKGROUND IMAGE CONTAINER (Behind Form) --- */}
            {/* Positioned absolutely within the relative parent */}
            {/* z-[-1] places it behind the form (which is implicitly z-0) */}
            {/* Inset classes stretch it; adjust negative values to make it bleed out */}
            {/* Added blur for subtlety */}
            
            <div
                className="fixed inset-0 z-[-1] bg-[url('/onboarding.jpg')] bg-cover bg-center dark:opacity-20 "
            />
            {/* --- END BACKGROUND IMAGE CONTAINER --- */}

            {/* Render the actual form component on top */}
            <CompleteProfileForm />
        </div>
    );
}