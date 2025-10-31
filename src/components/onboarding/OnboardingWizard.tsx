// src/components/onboarding/OnboardingWizard.tsx (Wrapped in Card)
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import KnowledgeLevelStep from './KnowledgeLevelStep';
import PrimaryGoalStep from './PrimaryGoalStep';
import LearningStyleStep from './LearningStyleStep';
import { User } from '@supabase/supabase-js';
import { toast } from 'sonner';

// --- Import Card components and Button ---
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react'; // Import Loader2 if not already present
import { useRouter } from 'next/navigation'; // <-- Import useRouter

// --- End Imports ---

// The types for the choices
type KnowledgeLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type PrimaryGoal = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i';

export default function OnboardingWizard({ user }: { user: User }) {
    const [step, setStep] = useState(1);
    const [knowledgeLevel, setKnowledgeLevel] = useState<KnowledgeLevel | null>(null);
    const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | null>(null);
    const [learningStyle, setLearningStyle] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async () => {
        // ... (handleSubmit logic remains the same)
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
            success: async (res) => { // Make success callback async
                if (!res.ok) {
                    const errData = await res.json();
                    throw new Error(errData.error || 'Failed to generate roadmap.');
                }
                const data = await res.json();
                // --- NEW: Check for redirectUrl ---
                if (data.redirectUrl) {
                    router.push(data.redirectUrl); // Use router.push for client-side navigation
                } else {
                    // Fallback if no redirectUrl is provided (shouldn't happen with the API change)
                    router.push('/view-roadmap');
                }
                // --- END NEW ---
                return data.message || 'Roadmap generated successfully!';
            },
            error: (err) => `Error: ${err.message || 'Could not generate roadmap.'}`,
            finally: () => setIsLoading(false),
        });
    };

    const allSelectionsMade = knowledgeLevel && primaryGoal && learningStyle;

    // --- Removed <main> tag ---
    // --- Wrapped content in Card components ---
    return (
        <Card className="w-full shadow-xl bg-transparent border-none"> {/* Transparent to use parent container styling */}
            <CardHeader className="text-center">
                {/* Dynamic header text based on current step */}
                <CardTitle className="text-3xl md:text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                    {step === 1 && "What's Your Current Python Knowledge?"}
                    {step === 2 && "What Are Your Learning Goals?"}
                    {step === 3 && "How Do You Prefer to Learn?"}
                </CardTitle>
                <CardDescription className="text-xl text-slate-400">
                    {step === 1 && "Choose the level that best describes your Python experience"}
                    {step === 2 && "Select your primary goal for learning Python"}
                    {step === 3 && "Pick the learning style that works best for you"}
                </CardDescription>
            </CardHeader>
            <CardContent className="p-6 md:p-2"> {/* Adjusted padding */}
                {/* --- Step Components remain inside CardContent --- */}
                {step === 1 && <KnowledgeLevelStep onSelect={(level) => { setKnowledgeLevel(level); setStep(2); }} />}
                {step === 2 && <PrimaryGoalStep onSelect={(goal) => { setPrimaryGoal(goal); setStep(3); }} />}
                {step === 3 && <LearningStyleStep onSelect={(style) => setLearningStyle(style)} />}
            </CardContent>
            {/* --- Moved Navigation to CardFooter --- */}
            <CardFooter className="flex justify-between items-center border-t border-slate-700/50 pt-6"> {/* Added border and padding */}
                <Button
                    variant="outline"
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    disabled={step === 1 || isLoading}
                    className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50"
                >
                    Back
                </Button>
                {allSelectionsMade ? (
                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0"
                    >
                        {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : 'Generate My Roadmap'}
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        onClick={() => setStep((s) => Math.min(3, s + 1))}
                        disabled={
                            isLoading ||
                            (step === 1 && !knowledgeLevel) ||
                            (step === 2 && !primaryGoal) ||
                            (step === 3 && !learningStyle)
                        }
                        className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50"
                    >
                        Next
                    </Button>
                )}
            </CardFooter>
            {/* --- End CardFooter --- */}
        </Card>
        // --- End Card ---
    );
}