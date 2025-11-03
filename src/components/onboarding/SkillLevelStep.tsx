// src/components/onboarding/SkillLevelStep.tsx
"use client";

import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider"; // You may need to install this: npx shadcn-ui@latest add slider

interface SkillLevelStepProps {
  // We pass in the skills linked to the path
  skills: Array<{ id: string; name: string }>;
  
  // This is the knowledgeLevels state object, e.g., { "html": 1, "css": 1 }
  values: Record<string, number>;
  
  // This is the function to update the state in the parent wizard
  onChange: (newValues: Record<string, number>) => void;
}

export default function SkillLevelStep({
  skills,
  values,
  onChange,
}: SkillLevelStepProps) {
  
  // This function updates only the specific skill that was changed
  const handleValueChange = (skillName: string, newValue: number) => {
    onChange({
      ...values,
      [skillName]: newValue,
    });
  };

  return (
    <div className="space-y-8 p-4">
      {skills.map((skill) => (
        <div key={skill.id} className="grid gap-4">
          <div className="flex items-center justify-between">
            <Label htmlFor={skill.id} className="text-lg text-slate-200">
              {skill.name}
            </Label>
            <span className="font-semibold text-blue-300">
              Level {values[skill.name.toLowerCase()] || 1} / 8
            </span>
          </div>
          <Slider
            id={skill.id}
            min={1}
            max={8}
            step={1}
            value={[values[skill.name.toLowerCase()] || 1]}
            onValueChange={(newVal: number[]) =>
              handleValueChange(skill.name.toLowerCase(), newVal[0])
            }
            className="[&_[role=slider]]:bg-blue-500 [&_[role=slider]]:h-5 [&_[role=slider]]:w-5"
          />
        </div>
      ))}
    </div>
  );
}