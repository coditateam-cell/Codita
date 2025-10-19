// src/app/admin/topics/[topicId]/edit/EditTopicFormLoader.tsx
'use client';

import { Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react'; // Import ComponentProps
import type EditTopicFormType from '@/components/admin/EditTopicForm'; // Import the type of the wrapped component

// Dynamically import the form component with SSR turned off.
const EditTopicForm = dynamic(
  () => import('@/components/admin/EditTopicForm'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

// This is a simple wrapper component that passes props through
export default function EditTopicFormLoader(props: ComponentProps<typeof EditTopicFormType>) {
  return <EditTopicForm {...props} />;
}