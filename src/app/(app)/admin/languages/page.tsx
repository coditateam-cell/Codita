// src/app/(app)/admin/languages/page.tsx
import { LanguageManager } from "@/components/admin/LanguageManager";
import { createServer } from "@/lib/supabase/server"; // <-- FIXED

export default async function AdminLanguagesPage() {
  const supabase = await createServer(); // <-- FIXED (added await)
  
  // We fetch the initial data on the server
  const { data: languages, error } = await supabase
    .from("languages")
    .select("id, name, icon_svg")
    .order("name");

  return (
    <div className="container mx-auto py-4">
      <h1 className="text-2xl font-bold mb-6">Manage Languages</h1>
      
      <LanguageManager initialLanguages={languages || []} />
    </div>
  );
}