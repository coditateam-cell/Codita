// src/app/(onboarding)/complete-profile/page.tsx (Enhanced with Landing Page Aesthetic)
'use client';
import CompleteProfileForm from '@/components/onboarding/CompleteProfileForm';

export default function CompleteProfilePage() {
    return (
        // The CompleteProfileForm now handles its own full-screen background
        // No need for additional containers here
        <CompleteProfileForm />
    );
}