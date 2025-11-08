"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

// --- 1. Define the new Mapping type ---
type LevelMapping = {
  knowledge_level: number;
  level_title: string | null;
  level_description: string | null;
};

// --- 2. Update the Props interface ---
// This component now renders ONE slider for a GROUP
interface SkillLevelStepProps {
  question: string; // The "tag" (e.g., "Python Programming")
  mappings: LevelMapping[];
  value: number;
  onChange: (newValue: number) => void;
}

export default function SkillLevelStep({
  question,
  mappings,
  value,
  onChange,
}: SkillLevelStepProps) {

  // --- 3. Find the text for the current slider value ---
  const currentLevel = value || 1;
  const currentMapping = mappings.find(
    (m) => m.knowledge_level === currentLevel
  );

  return (
    // This is no longer a map, just a single div
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <Label htmlFor={question} className="text-lg text-slate-200">
          {question}
        </Label>
        <span className="font-semibold text-blue-300">
          {currentMapping?.level_title || `Level ${currentLevel}`} / 8
        </span>
      </div>
      <Slider
        id={question}
        min={1}
        max={8}
        step={1}
        value={[currentLevel]}
        onValueChange={(newVal: number[]) => onChange(newVal[0])}
        className="[&_[role=slider]]:bg-blue-500 [&_[role=slider]]:h-5 [&_[role=slider]]:w-5"
      />
      {currentMapping?.level_description && (
        <p className="text-sm text-slate-400 pl-1">
          {currentMapping.level_description}
        </p>
      )}
    </div>
  );
}