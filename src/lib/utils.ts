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
const PISTON_LANGUAGE_MAP: Record<string, { pistonName: string; version: string }> = {
  python: { pistonName: "python", version: "3.10.0" },
  javascript: { pistonName: "javascript", version: "18.15.0" },
  typescript: { pistonName: "typescript", version: "5.0.3" },
  java: { pistonName: "java", version: "15.0.2" },
  cpp: { pistonName: "c++", version: "10.2.0" },
  c: { pistonName: "c", version: "10.2.0" },
  // Add any other languages you support
};


/**
 * Gets the Piston API-safe name and version for a given language.
 * @param dbLanguageName The name of the language as stored in your database (e.g., "JavaScript")
 * @returns An object with { pistonName, version } or null if not found.
 */
export function getPistonLanguage(languageName: string | null | undefined) {
  if (!languageName) {
    return PISTON_LANGUAGE_MAP.python; // Default to Python
  }
  return PISTON_LANGUAGE_MAP[languageName.toLowerCase()] || PISTON_LANGUAGE_MAP.python;
}