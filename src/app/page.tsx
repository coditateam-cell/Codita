// src/app/page.tsx (Final Version with Onboarding Logic)
import { createServer } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClientPage from '@/components/dashboard/DashboardClientPage';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { Toaster } from 'sonner';
import { User } from '@supabase/supabase-js';

export default async function DashboardPage() {
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/login');
  }

  // Fetch the user's profile, including the key onboarding field
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, knowledge_level')
    .eq('id', user.id)
    .single();

  // If the user hasn't completed onboarding, show the wizard
  if (!profile?.knowledge_level) {
    return (
      <>
        <Toaster richColors />
        <OnboardingWizard user={user} />
      </>
    );
  }

  // Otherwise, show the normal dashboard
  const { count: topicsCompleted } = await supabase
    .from('user_topic_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);
  
  const totalTopics = 50; 

  return (
    <div className="flex h-full">
        {/* The DashboardClientPage includes the sidebar and main content */}
        <DashboardClientPage
            userName={profile.full_name}
            topicsCompleted={topicsCompleted ?? 0}
            totalTopics={totalTopics}
        />
    </div>
  );
}