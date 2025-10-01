// app/(dashboard)/page.tsx (Updated)
import { createServer } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClientPage from '@/components/dashboard/DashboardClientPage';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import { Toaster } from 'sonner';

export default async function DashboardPage() {
  const supabase = await createServer();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, knowledge_level')
    .eq('id', user.id)
    .single();

  if (!profile?.knowledge_level) {
    return (
      <>
        <Toaster richColors />
        <OnboardingWizard user={user} />
      </>
    );
  }

  const { count: topicsCompleted } = await supabase
    .from('user_topic_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);
  
  const totalTopics = 50; 

  // No extra layout divs are needed here, as the new layout.tsx handles it
  return (
    <DashboardClientPage
        userName={profile.full_name}
        topicsCompleted={topicsCompleted ?? 0}
        totalTopics={totalTopics}
    />
  );
}