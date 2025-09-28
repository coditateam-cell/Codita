// src/components/onboarding/OnboardingWizard.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';

const ProgressBar = ({ current, total }: { current: number, total: number }) => (
  <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6">
    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${(current / total) * 100}%` }}></div>
  </div>
);

export default function OnboardingWizard({ user }: { user: User }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const totalSteps = 4;

  const handleNext = () => setStep(prev => prev + 1);
  const handleSelect = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    handleNext();
  };
  
  const handleFinish = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from('profiles').update(formData).eq('id', user.id);
    if (error) {
      toast.error('Failed to save preferences.');
      setIsLoading(false);
    } else {
      toast.success('Your personalized plan is ready!');
      router.refresh(); // This reloads the server component and shows the dashboard
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-800">
      <div className="w-full max-w-lg p-8 space-y-6 bg-white dark:bg-gray-900 rounded-lg shadow-md">
        <ProgressBar current={step} total={totalSteps} />
        
        {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold">Welcome to Mentora! 👋</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-300">Let's personalize your learning path.</p>
              <Button onClick={handleNext} className="mt-6">Let's Get Started</Button>
            </div>
        )}
        {step === 2 && (
             <div>
                <h2 className="text-xl font-semibold">What's your current Python knowledge?</h2>
                <div className="mt-4 space-y-3">
                  <Button variant="outline" className="w-full justify-start text-left h-auto py-3" onClick={() => handleSelect('knowledge_level', 'beginner')}>Beginner</Button>
                  <Button variant="outline" className="w-full justify-start text-left h-auto py-3" onClick={() => handleSelect('knowledge_level', 'intermediate')}>Intermediate</Button>
                  <Button variant="outline" className="w-full justify-start text-left h-auto py-3" onClick={() => handleSelect('knowledge_level', 'advanced')}>Advanced</Button>
                </div>
            </div>
        )}
        {step === 3 && (
            <div>
                <h2 className="text-xl font-semibold">What is your primary goal?</h2>
                <div className="mt-4 space-y-3">
                  <Button variant="outline" className="w-full justify-start" onClick={() => handleSelect('primary_goal', 'job_prep')}>💼 Prepare for jobs</Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => handleSelect('primary_goal', 'ai_ml')}>🤖 AI/ML/Data Science</Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => handleSelect('primary_goal', 'automation')}>⚙️ Automate tasks</Button>
                </div>
            </div>
        )}
        {step === 4 && (
          <div>
            <h2 className="text-2xl font-bold">You're all set!</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">We've created a personalized plan for you.</p>
            <Button onClick={handleFinish} disabled={isLoading} className="mt-6 w-full">
              {isLoading ? <Loader2 className="animate-spin" /> : "Go to My Dashboard"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}