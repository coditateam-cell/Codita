// src/components/onboarding/OnboardingWizard.tsx
"use client";

import { useState, useEffect, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import KnowledgeLevelStep from "./KnowledgeLevelStep";
import PrimaryGoalStep from "./PrimaryGoalStep";
import LearningStyleStep from "./LearningStyleStep";
import SkillLevelStep from "./SkillLevelStep"; // <-- IMPORTING OUR NEW COMPONENT
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tables } from "@/types/supabase";

// --- Types ---
type PrimaryGoal = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i";

// This is the new type we defined in the previous step
type CareerPathWithSkills = Tables<"career_paths"> & {
  skill_modules: Array<{ id: string; name: string }>;
  path_type: "LANGUAGE" | "CAREER"; // <-- ADD THIS LINE
};

// --- Main Wizard Component Logic ---
function OnboardingWizardComponent({ user }: { user: User }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathId = searchParams.get("pathId");

  // --- NEW DYNAMIC STATE ---
  const [step, setStep] = useState(1);
  const [courseData, setCourseData] = useState<CareerPathWithSkills | null>(
    null
  );
  
  // This replaces the old `knowledgeLevel`. It's now an object.
  // For LANGUAGE: { "python": 3 }
  // For CAREER: { "html": 1, "css": 1, "javascript": 1 }
  const [knowledgeLevels, setKnowledgeLevels] = useState<Record<string, number>>(
    {}
  );
  
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | null>(null);
  const [learningStyle, setLearningStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // --- NEW DATA FETCHING (Step 1) ---
  useEffect(() => {
    if (!pathId) {
      toast.error("No course selected. Redirecting...");
      router.push("/courses");
      return;
    }

    const fetchCourseData = async () => {
      setIsDataLoading(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from("career_paths")
        .select("*, skill_modules ( id, name )") // Fetch path and its skills
        .eq("id", pathId)
        .single();

      if (error || !data) {
        toast.error("Could not load course data. Please try again.");
        router.push("/courses");
        return;
      }

      setCourseData(data as CareerPathWithSkills);

      // --- NEW: Initialize knowledgeLevels based on path type ---
      if (data.path_type === "CAREER") {
        // For CAREER, create an object from all its skills, defaulting to level 1
        // For CAREER, create an object from all its skills, defaulting to level 1
        const initialLevels = data.skill_modules.reduce(
          (acc: Record<string, number>, skill: { id: string; name: string }) => {
            acc[skill.name.toLowerCase()] = 1;
            return acc;
          },
          {} as Record<string, number>
        );
        setKnowledgeLevels(initialLevels);
      } else {
        // For LANGUAGE, just use a single key (e.g., 'level')
        setKnowledgeLevels({ level: 1 });
      }

      setIsDataLoading(false);
    };

    fetchCourseData();
  }, [pathId, router]);

  // --- NEW DYNAMIC SUBMIT (Step 2) ---
  const handleSubmit = async () => {
    if (!learningStyle || Object.keys(knowledgeLevels).length === 0) {
      toast.error("Please complete all steps.");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast.error("Authentication error. Please log in again.");
      setIsLoading(false);
      return;
    }

    // --- The body is now fully dynamic ---
    const promise = fetch("/api/onboarding", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        pathId: pathId, // <-- NEW
        knowledgeLevels: knowledgeLevels, // <-- NEW (sends the object)
        primaryGoal: primaryGoal, // (will be null for CAREER, which is correct)
        learningStyle: learningStyle,
      }),
    });
    
    // ... (rest of toast.promise is unchanged) ...
    toast.promise(promise, {
      loading: "Generating your personalized roadmap...",
      success: async (res) => {
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Failed to generate roadmap.");
        }
        const data = await res.json();
        if (data.redirectUrl) {
          router.push(data.redirectUrl);
        } else {
          router.push("/view-roadmap");
        }
        return data.message || "Roadmap generated successfully!";
      },
      error: (err) => `Error: ${err.message || "Could not generate roadmap."}`,
      finally: () => setIsLoading(false),
    });
  };

  // --- NEW DYNAMIC STEP LOGIC (Step 3) ---

  const handleNext = () => {
    // For CAREER paths, we skip step 2 (Goal)
    if (step === 1 && courseData?.path_type === "CAREER") {
      setStep(3);
    } else if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    // For CAREER paths, we skip step 2 (Goal)
    if (step === 3 && courseData?.path_type === "CAREER") {
      setStep(1);
    } else if (step > 1) {
      setStep(step - 1);
    }
  };

  // --- NEW DYNAMIC COMPLETION CHECK (Step 4) ---
  const isLanguagePath = courseData?.path_type === "LANGUAGE";
  const isCareerPath = courseData?.path_type === "CAREER";

  let allSelectionsMade = false;
  if (isLanguagePath) {
    allSelectionsMade =
      !!(Object.keys(knowledgeLevels).length > 0 && primaryGoal && learningStyle);
  } else if (isCareerPath) {
    allSelectionsMade =
      !!(Object.keys(knowledgeLevels).length > 0 && learningStyle);
  }

  // --- DYNAMIC RENDER ---
  if (isDataLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <Card className="w-full shadow-xl bg-transparent border-none">
      <CardHeader className="text-center">
        {/* --- DYNAMIC TITLES --- */}
        <CardTitle className="text-3xl md:text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
          {step === 1 &&
            `What's Your Current Knowledge in ${courseData?.title}?`}
          {step === 2 && isLanguagePath && "What Are Your Learning Goals?"}
          {step === 3 && "How Do You Prefer to Learn?"}
        </CardTitle>
        <CardDescription className="text-xl text-slate-400">
          {step === 1 &&
            isLanguagePath &&
            "Choose the level that best describes your experience."}
          {step === 1 &&
            isCareerPath &&
            "Rate your knowledge for each skill in this path (1=Beginner, 8=Expert)."}
          {step === 2 &&
            isLanguagePath &&
            "Select your primary goal."}
          {step === 3 && "Pick the learning style that works best for you."}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6 md:p-2">
        {/* --- DYNAMIC STEP RENDERING --- */}
        
        {/* Step 1: Knowledge (Dynamic) */}
        {step === 1 && isLanguagePath && (
          <KnowledgeLevelStep
            onSelect={(level) => {
              setKnowledgeLevels({ level: level }); // Use a generic key
              handleNext();
            }}
          />
        )}
        {step === 1 && isCareerPath && courseData?.skill_modules && (
          <SkillLevelStep
            skills={courseData.skill_modules}
            values={knowledgeLevels}
            onChange={setKnowledgeLevels}
          />
        )}

        {/* Step 2: Goal (Only for LANGUAGE paths) */}
        {step === 2 && isLanguagePath && (
          <PrimaryGoalStep
            onSelect={(goal) => {
              setPrimaryGoal(goal);
              handleNext();
            }}
          />
        )}

        {/* Step 3: Style (For all paths) */}
        {step === 3 && (
          <LearningStyleStep onSelect={(style) => setLearningStyle(style)} />
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between items-center border-t border-slate-700/50 pt-6">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={step === 1 || isLoading}
          className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50"
        >
          Back
        </Button>

        {/* --- DYNAMIC NEXT/SUBMIT BUTTONS --- */}
        
        {step === 3 && allSelectionsMade ? (
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0"
          >
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
            ) : (
              "Generate My Roadmap"
            )}
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={handleNext}
            disabled={
              isLoading ||
              step === 3 ||
              (step === 1 && Object.keys(knowledgeLevels).length === 0) ||
              (step === 2 && !primaryGoal)
            }
            className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50"
          >
            Next
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

// --- NEW SUSPENSE WRAPPER (Step 3) ---
// We must wrap the component in Suspense to use `useSearchParams`
export default function OnboardingWizard(props: { user: User }) {
  return (
    <Suspense fallback={<Loader2 className="h-12 w-12 animate-spin text-blue-500" />}>
      <OnboardingWizardComponent {...props} />
    </Suspense>
  );
}