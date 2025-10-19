'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client'; // 1. Import the new client helper
import KnowledgeLevelStep from './KnowledgeLevelStep';
import PrimaryGoalStep from './PrimaryGoalStep';
import LearningStyleStep from './LearningStyleStep';

type KnowledgeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type PrimaryGoal = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i';

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel | null>(null);
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | null>(null);
  const [learningStyle, setLearningStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 2. This function is updated to include the auth token
  const handleSubmit = async () => {
    if (!knowledgeLevel || !primaryGoal || !learningStyle) {
      setError('Please complete all steps.');
      return;
    }
    setIsLoading(true);
    setError(null);

    // Create a client-side Supabase client
    const supabase = createClient();
    
    // Get the current user's session which contains the access token
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      setError('You must be logged in to create a roadmap.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add the Authorization header with the user's token
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          knowledge_level: knowledgeLevel,
          primary_goal: primaryGoal,
          learning_style: learningStyle,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Something went wrong.');
      }
      
      // Redirect to the roadmap page on success
      window.location.href = '/roadmap';

    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : String(err)) || 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const allSelectionsMade = knowledgeLevel && primaryGoal && learningStyle;

  return (
    <div className="max-w-2xl mx-auto p-4">
      {step === 1 && (
        <KnowledgeLevelStep
          onSelect={(level) => {
            setKnowledgeLevel(level);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <PrimaryGoalStep
          onSelect={(goal) => {
            setPrimaryGoal(goal);
            setStep(3);
          }}
        />
      )}

      {step === 3 && (
        <LearningStyleStep
          onSelect={(style) => {
            setLearningStyle(style);
          }}
        />
      )}

      <div className="mt-8 pt-4 border-t">
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1 || isLoading}
            className="px-4 py-2 border rounded-md disabled:opacity-50"
          >
            Back
          </button>

          {allSelectionsMade ? (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md disabled:bg-blue-400"
            >
              {isLoading ? 'Generating...' : 'Generate My Roadmap'}
            </button>
          ) : (
             <button
              onClick={() => setStep((s) => Math.min(3, s + 1))}
              disabled={step === 3}
              className="px-4 py-2 border rounded-md disabled:opacity-50"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}