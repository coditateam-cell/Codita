'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import KnowledgeLevelStep from './KnowledgeLevelStep'; // Assuming this file exists
import PrimaryGoalStep from './PrimaryGoalStep';     // Assuming this file exists
import LearningStyleStep from './LearningStyleStep'; // Assuming this file exists
import { User } from '@supabase/supabase-js';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

// The types for the choices
type KnowledgeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type PrimaryGoal = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i';

export default function OnboardingWizard({ user }: { user: User }) {
  const [step, setStep] = useState(1);
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel | null>(null);
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | null>(null);
  const [learningStyle, setLearningStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!knowledgeLevel || !primaryGoal || !learningStyle) {
      toast.error('Please complete all steps.');
      return;
    }
    setIsLoading(true);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast.error('Authentication error. Please log in again.');
      setIsLoading(false);
      return;
    }

    const promise = fetch('/api/onboarding', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        knowledge_level: knowledgeLevel,
        primary_goal: primaryGoal,
        learning_style: learningStyle,
      }),
    });

    toast.promise(promise, {
      loading: 'Generating your personalized roadmap...',
      success: () => {
        // On success, redirect to the homepage. The logic in page.tsx will then show the dashboard.
        window.location.href = '/view-roadmap';
        return 'Roadmap generated successfully!';
      },
      error: 'Failed to generate roadmap. Please try again.',
    });

    try {
      await promise;
    } catch (e) {
      // Error is handled by toast.promise
    } finally {
      setIsLoading(false);
    }
  };

  const allSelectionsMade = knowledgeLevel && primaryGoal && learningStyle;

  return (
    <main className="container mx-auto py-10">
      {/* 1. Wrap the content in a motion.div */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
            ></motion.div>
      <h1 className="text-4xl font-bold text-center mb-8">Let's Personalize Your Learning Path</h1>
      <div className="max-w-2xl mx-auto p-4">
        {step === 1 && <KnowledgeLevelStep onSelect={(level) => { setKnowledgeLevel(level); setStep(2); }} />}
        {step === 2 && <PrimaryGoalStep onSelect={(goal) => { setPrimaryGoal(goal); setStep(3); }} />}
        {step === 3 && <LearningStyleStep onSelect={(style) => setLearningStyle(style)} />}
        <div className="mt-8 pt-4 border-t">
          <div className="flex justify-between items-center">
            <button
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || isLoading}
              className="px-4 py-2 border rounded-md disabled:opacity-50"
            >
              Back
            </button>
            {allSelectionsMade ? (
              <button onClick={handleSubmit} disabled={isLoading} className="px-6 py-2 bg-blue-600 text-white rounded-md disabled:bg-blue-400">
                {isLoading ? 'Generating...' : 'Generate My Roadmap'}
              </button>
            ) : (
              <button onClick={() => setStep((s) => Math.min(3, s + 1))} disabled={step === 3 || (step === 1 && !knowledgeLevel) || (step === 2 && !primaryGoal)} className="px-4 py-2 border rounded-md disabled:opacity-50">
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}