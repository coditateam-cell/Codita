// src/app/(app)/learn/page.tsx (Updated)
import LearnPageClient from './LearnPageClient';

export default function LearnPage() {
  // This page now renders the client component, which contains its own layout.
  return (
    <LearnPageClient>
      {/* This is the default content for the /learn route */}
      <div className="flex h-full flex-col items-center justify-center rounded-lg border-2 border-dashed bg-gray-50">
        <h1 className="text-xl font-semibold">Select a topic to start learning</h1>
        <p className="mt-2 text-gray-500">Your learning journey begins here!</p>
      </div>
    </LearnPageClient>
  );
}