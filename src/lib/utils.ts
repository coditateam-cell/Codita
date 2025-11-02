import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


// src/lib/utils.ts

// ... (keep your existing 'cn' function)

// ADD THIS NEW FUNCTION:
// This maps your database language names to the Piston API names and versions
// You MUST expand this map as you add new languages to your admin panel
const PISTON_LANGUAGES: Record<string, { pistonName: string; version: string }> = {
  // Key = The 'name' from your 'languages' table
  "Python": { pistonName: "python", version: "3.10.0" },
  "JavaScript": { pistonName: "javascript", version: "18.15.0" },
  "Java": { pistonName: "java", version: "15.0.2" },
  "C++": { pistonName: "cpp", version: "10.2.0" },
  "C#": { pistonName: "csharp", version: "6.12.0" },
  "TypeScript": { pistonName: "typescript", version: "5.0.3" },
};

/**
 * Gets the Piston API-safe name and version for a given language.
 * @param dbLanguageName The name of the language as stored in your database (e.g., "JavaScript")
 * @returns An object with { pistonName, version } or null if not found.
 */
export function getPistonLanguage(dbLanguageName: string) {
  return PISTON_LANGUAGES[dbLanguageName] || null;
}