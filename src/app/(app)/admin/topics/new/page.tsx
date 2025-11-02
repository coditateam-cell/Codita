// src/app/(app)/admin/topics/new/page.tsx
import { createServer } from "@/lib/supabase/server";
// This path is correct, relative from 'new' folder:
import EditTopicFormLoader from "../[topicId]/edit/EditTopicFormLoader"; 

// Fetch data needed for the form's dropdowns
async function getFormData() {
  const supabase = await createServer();

  const { data: languages } = await supabase
    .from("languages")
    .select("id, name");
  
  // REMOVED: skill_modules fetch.

  return {
    languages: languages || [],
    // REMOVED: skillModules
  };
}

export default async function NewTopicPage() {
  const { languages } = await getFormData(); // REMOVED: skillModules

  // 1. Create a "dummy" topic to satisfy the prop type
  const newTopic = {
    id: "new", // Placeholder
    title: "",
    category: "",
    order_number: 1,
    has_assignment: false,
    has_test: false,
    auto_complete: false,
    language_id: null,
    // REMOVED: skill_module_id
    difficulty_level: "easy",
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Create New Topic</h1>
      {/* We pass ONLY the props your form still needs:
        - topic
        - initialContentBlocks
        - languages
      */}
      <EditTopicFormLoader
        topic={newTopic}
        initialContentBlocks={[]}
        languages={languages}
        // REMOVED: skillModules prop
      />
    </div>
  );
}