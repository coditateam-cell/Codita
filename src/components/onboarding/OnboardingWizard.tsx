"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import KnowledgeLevelStep from "./KnowledgeLevelStep";
import PrimaryGoalStep from "./PrimaryGoalStep";
import LearningStyleStep from "./LearningStyleStep";
import SkillLevelStep from "./SkillLevelStep";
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

// 1. UPDATED TYPES TO INCLUDE THE NEW "TAG"
type LevelMapping = {
  knowledge_level: number;
  level_title: string | null;
  level_description: string | null;
};

type SkillModuleWithMappings = {
  id: string;
  name: string;
  onboarding_question: string | null; // <-- The new "tag"
  mappings: LevelMapping[];
};

type CareerPathWithSkills = Tables<"career_paths"> & {
  skill_modules: SkillModuleWithMappings[];
  path_type: "LANGUAGE" | "CAREER";
};

// This is the new grouped structure for the UI
type OnboardingGroup = {
  question: string; // The "tag" (e.g., "Python Programming")
  skillModuleNames: string[]; // The *names* of all modules in this group
  mappings: LevelMapping[]; // Mappings from the *first* module (for text)
};
// --- END TYPE DEFINITIONS ---

function OnboardingWizardComponent({ user }: { user: User }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathId = searchParams.get("pathId");

  const [step, setStep] = useState(1);
  const [courseData, setCourseData] = useState<CareerPathWithSkills | null>(null);
  const [knowledgeLevels, setKnowledgeLevels] = useState<Record<string, number>>({});
  const [primaryGoal, setPrimaryGoal] = useState<PrimaryGoal | null>(null);
  const [learningStyle, setLearningStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);

  // --- 2. UPDATE THE DATA FETCH QUERY ---
  useEffect(() => {
    if (!pathId) {
      // Show a smooth loading state before redirecting
      setTimeout(() => {
        toast.error("Please select a learning path first.");
        router.push("/courses");
      }, 1000); // Give a brief moment for the page to load
      return;
    }

    const fetchCourseData = async () => {
      setIsDataLoading(true);
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from("career_paths")
        .select(`
          *,
          skill_modules ( 
            id, 
            name,
            onboarding_question, 
            mappings:skill_module_mapping ( 
              knowledge_level, 
              level_title, 
              level_description 
            )
          )
        `)
        .eq("id", pathId)
        .single();

      if (error || !data) {
        toast.error("Could not load course data. Please try again.");
        console.error("Error fetching course data:", error);
        router.push("/courses");
        return;
      }

      const pathData = data as any as CareerPathWithSkills;
      setCourseData(pathData);

      // Initialize the knowledgeLevels state
      const initialLevels: Record<string, number> = {};
      if (pathData.path_type === "CAREER") {
        for (const mod of pathData.skill_modules) {
          // Use the tag as the key!
          const key = mod.onboarding_question;
          if (key) { // Only add if it has a question tag
            if (!initialLevels[key]) {
              initialLevels[key] = 1;
            }
          }
        }
      } else {
        initialLevels.level = 1; // For LANGUAGE paths
      }
      setKnowledgeLevels(initialLevels);
      setIsDataLoading(false);
    };

    fetchCourseData();
  }, [pathId, router]);

  // --- 3. "GROUPING" LOGIC ---
  // This is the magic. We group the 9 boxes into ~3 sliders.
  const onboardingGroups = useMemo(() => {
    if (!courseData || courseData.path_type !== "CAREER") return [];
    
    const groups = new Map<string, OnboardingGroup>();
    
    for (const mod of courseData.skill_modules) {
      const key = mod.onboarding_question;
      // Skip modules with no tag (like "Interview Patterns")
      if (!key) continue; 

      if (!groups.has(key)) {
        groups.set(key, {
          question: key,
          skillModuleNames: [],
          mappings: mod.mappings, // Use 1st module's text
        });
      }
      // Add the module's *name* (lowercase) for the API
      groups.get(key)!.skillModuleNames.push(mod.name.toLowerCase());
    }
    return Array.from(groups.values());
  }, [courseData]);

  // --- 4. HANDLE SLIDER CHANGE ---
  // When a "group" slider moves, update its value in the state.
  const handleGroupKnowledgeChange = (groupQuestion: string, level: number) => {
    setKnowledgeLevels(prev => ({
      ...prev,
      [groupQuestion]: level,
    }));
  };

  const handleSubmit = async () => {
    if (!learningStyle || Object.keys(knowledgeLevels).length === 0) {
      toast.error("Please complete all steps.");
      return;
    }
    setIsLoading(true);

    // --- 5. PREPARE DATA FOR API ---
    // The API doesn't understand "groups". We must "un-group" the data
    // from {"Python Programming": 3} to {"python fundamentals": 3, "advanced python & oop": 3}
    let finalKnowledgeLevels: Record<string, number> = {};
    
    if (isCareerPath) {
      for (const group of onboardingGroups) {
        const levelForThisGroup = knowledgeLevels[group.question];
        for (const moduleName of group.skillModuleNames) {
          finalKnowledgeLevels[moduleName] = levelForThisGroup;
        }
      }
    } else {
      finalKnowledgeLevels = knowledgeLevels; // It's just {"level": 3}
    }
    // --- End API Prep ---
    
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { /* ... error handling ... */ return; }

    const promise = fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({
        pathId: pathId, 
        knowledgeLevels: finalKnowledgeLevels, // <-- Send the "un-grouped" data
        primaryGoal: primaryGoal, 
        learningStyle: learningStyle,
      }),
    });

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
  
  // ... (handleNext, handleBack, allSelectionsMade... all remain the same) ...
  const handleNext = () => {
    if (step === 1 && courseData?.path_type === "CAREER") {
      setStep(3);
    } else if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step === 3 && courseData?.path_type === "CAREER") {
      setStep(1);
    } else if (step > 1) {
      setStep(step - 1);
    }
  };

  const isLanguagePath = courseData?.path_type === "LANGUAGE";
  const isCareerPath = courseData?.path_type === "CAREER";

  let allSelectionsMade = false;
  if (isLanguagePath) {
    allSelectionsMade =
      !!(Object.keys(knowledgeLevels).length > 0 && primaryGoal && learningStyle);
  } else if (isCareerPath) {
    // Check if all *group* sliders have a value
    const allGroupsRated = onboardingGroups.every(g => knowledgeLevels[g.question] >= 1);
    allSelectionsMade = !!(allGroupsRated && learningStyle);
  }

  if (isDataLoading) {
      return (
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        </div>
      );
  }

  const languagePathMappings = isLanguagePath && courseData?.skill_modules?.[0] ? courseData.skill_modules[0].mappings : [];

  return (
    <Card className="w-full shadow-xl bg-transparent border-none">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl md:text-3xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
          {step === 1 &&
            `What's Your Current Knowledge in ${courseData?.title}?`}
          {step === 2 && isLanguagePath && "What Are Your Learning Goals?"}
          {step === 3 && "How Do You Prefer to Learn?"}
        </CardTitle>
        <CardDescription className="text-xl text-slate-400">
          {step === 1 &&
            isLanguagePath &&
            "Hover over a level to see what it includes."}
          {step === 1 &&
            isCareerPath &&
            "Rate your knowledge for each skill group in this path (1=Beginner, 8=Expert)."}
          {step === 2 &&
            isLanguagePath &&
            "Select your primary goal."}
          {step === 3 && "Pick the learning style that works best for you."}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6 md:p-2">
        {/* --- 6. UPDATE THE RENDER LOGIC --- */}
        
        {step === 1 && isLanguagePath && (
          <KnowledgeLevelStep
            onSelect={(level) => {
              setKnowledgeLevels({ level: level });
              handleNext();
            }}
            mappings={languagePathMappings}
          />
        )}
        
        {step === 1 && isCareerPath && (
          // This component now receives a *single group* at a time
          <div className="space-y-8 p-4">
            {onboardingGroups.map((group) => (
              <SkillLevelStep
                key={group.question}
                question={group.question}
                mappings={group.mappings}
                value={knowledgeLevels[group.question] || 1}
                onChange={(level) => handleGroupKnowledgeChange(group.question, level)}
              />
            ))}
          </div>
        )}

        {/* ... (Rest of the steps are unchanged) ... */}
        {step === 2 && isLanguagePath && (
          <PrimaryGoalStep
            onSelect={(goal) => {
              setPrimaryGoal(goal);
              handleNext();
            }}
          />
        )}
        {step === 3 && (
          <LearningStyleStep onSelect={(style) => setLearningStyle(style)} />
        )}
      </CardContent>

      {/* ... (CardFooter remains the same) ... */}
      <CardFooter className="flex justify-between items-center border-t border-slate-700/50 pt-6">
        <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1 || isLoading}
            className="bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50"
          >
            Back
        </Button>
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

// ... (Suspense wrapper remains the same) ...
export default function OnboardingWizard(props: { user: User }) {
  return (
    <Suspense fallback={<Loader2 className="h-12 w-12 animate-spin text-blue-500" />}>
      <OnboardingWizardComponent {...props} />
    </Suspense>
  );
}