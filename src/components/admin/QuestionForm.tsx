// src/components/admin/QuestionForm.tsx (Updated)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import CodeEditor from '@/components/learn/CodeEditor';
import { createClient } from '@/lib/supabase/client';

// Define the schema for the question form using Zod
const questionSchema = z.object({
  topic_id: z.string().uuid("Please select a topic."),
  question_type: z.enum(['theory', 'coding']),
  difficulty: z.enum(['easy', 'medium', 'hard', 'god']),
  question_text: z.string().min(1, 'Question text is required'),
  options: z.object({
    a: z.string(),
    b: z.string(),
    c: z.string(),
    d: z.string(),
  }).optional(),
  correct_answer: z.string().min(1, 'Correct answer is required'),
  explanation: z.string().optional(),
  code_stub: z.string().optional(),
  assign_to_test: z.string().optional(),
});

type QuestionFormData = z.infer<typeof questionSchema>;

// Define types for the component's props
type Topic = { id: string; title: string };
type QuestionOptions = { a: string; b: string; c: string; d: string };
type Question = {
    id: string;
    topic_id: string;
    question_type: 'theory' | 'coding';
    difficulty: 'easy' | 'medium' | 'hard' | 'god';
    question_text: string;
    options: QuestionOptions | null; // Allow null if options might not exist
    correct_answer: string;
    explanation?: string | null;
    code_stub?: string | null;
};

interface QuestionFormProps {
  topics: Topic[];
  initialData?: Question;
}

export default function QuestionForm({ topics, initialData }: QuestionFormProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    getValues,
    formState: { errors },
  } = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      topic_id: initialData?.topic_id || undefined,
      question_type: initialData?.question_type || 'theory',
      difficulty: initialData?.difficulty || 'easy',
      question_text: initialData?.question_text || '',
      options: initialData?.options || { a: '', b: '', c: '', d: '' },
      correct_answer: initialData?.correct_answer || '',
      explanation: initialData?.explanation || '',
      code_stub: initialData?.code_stub || '',
      assign_to_test: 'none',
    },
  });

  const questionType = watch('question_type');

  const onSubmit = async (data: QuestionFormData) => {
    setIsSaving(true);
    const { assign_to_test, ...questionData } = data;
    const apiEndpoint = initialData
      ? `/api/admin/questions/${initialData.id}`
      : '/api/admin/questions';
    const method = initialData ? 'PUT' : 'POST';

    try {
      // Step 1: Create the question
      const response = await fetch(apiEndpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(questionData),
      });
      
      const newQuestion = await response.json();
      if (!response.ok) {
        throw new Error(newQuestion.error || 'Failed to save the question.');
      }

      // Step 2: If a test is selected, assign the question to it
      if (!initialData && assign_to_test && assign_to_test !== 'none') {
        const supabase = createClient();
        
        // Find or create the test
        let { data: test } = await supabase
          .from('tests')
          .select('id')
          .eq('topic_id', newQuestion.topic_id)
          .eq('test_type', assign_to_test)
          .single();

        if (!test) {
          const topicTitle = topics.find(t => t.id === newQuestion.topic_id)?.title || 'Test';
          const generatedTitle = `${topicTitle} - ${assign_to_test.charAt(0).toUpperCase() + assign_to_test.slice(1)}`;

          const { data: newTest, error: testError } = await supabase
            .from('tests')
            .insert({ 
              topic_id: newQuestion.topic_id, 
              test_type: assign_to_test,
              title: generatedTitle // This is the fix
            })
            .select('id')
            .single();
          if (testError) throw new Error(`Failed to create the test: ${testError.message}`);
          test = newTest;
        }
        
        // Assign the question to the test
        await supabase
          .from('test_questions')
          .insert({ test_id: test.id, question_id: newQuestion.id });
        
        toast.success(`Question created and added to "${assign_to_test}" test!`);
      } else {
        toast.success(`Question ${initialData ? 'updated' : 'created'} successfully!`);
      }

      // Step 3: Reset or redirect
      if (initialData) {
        router.push('/admin/questions');
        router.refresh();
      } else {
        const { topic_id, question_type, difficulty, assign_to_test: currentAssign } = getValues();
        reset({
          topic_id,
          question_type,
          difficulty,
          assign_to_test: currentAssign,
          question_text: '',
          options: { a: '', b: '', c: '', d: '' },
          correct_answer: '',
          explanation: '',
          code_stub: '',
        });
      }
    } catch (error: unknown) { // FIX: Use unknown or Error
      toast.error(`An error occurred: ${(error instanceof Error ? error.message : String(error))}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 border rounded-lg">
        {/* Topic Selection */}
        <div className="space-y-2">
          <Label htmlFor="topic_id">Topic *</Label>
          <Controller
            name="topic_id"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map(topic => (
                    <SelectItem key={topic.id} value={topic.id}>
                      {topic.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.topic_id && <p className="text-sm text-red-600">{errors.topic_id.message}</p>}
        </div>

        {/* Assign to Test */}
        <div className="space-y-2">
            <Label htmlFor="assign_to_test">Assign to Test (Optional)</Label>
            <Controller
                name="assign_to_test"
                control={control}
                render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="assignment">Assignment</SelectItem>
                            <SelectItem value="basic">Basic Test</SelectItem>
                            <SelectItem value="advanced">Advanced Test</SelectItem>
                        </SelectContent>
                    </Select>
                )}
            />
        </div>

        {/* Question Type */}
        <div className="space-y-2">
            <Label htmlFor="question_type">Question Type</Label>
            <Controller
                name="question_type"
                control={control}
                render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="theory">Theory (MCQ)</SelectItem>
                            <SelectItem value="coding">Coding</SelectItem>
                        </SelectContent>
                    </Select>
                )}
            />
        </div>

        {/* Difficulty */}
        <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty</Label>
            <Controller
                name="difficulty"
                control={control}
                render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="easy">Easy</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="hard">Hard</SelectItem>
                             <SelectItem value="god">God</SelectItem>
                        </SelectContent>
                    </Select>
                )}
            />
        </div>
      </div>

      {/* Question Text */}
      <div className="space-y-2">
        <Label htmlFor="question_text">Question Text *</Label>
        <Textarea id="question_text" {...register('question_text')} placeholder="Enter the question here..." rows={4}/>
        {errors.question_text && <p className="text-sm text-red-600">{errors.question_text.message}</p>}
      </div>

      {/* Conditional Fields based on Question Type */}
      {questionType === 'theory' ? (
        <div className="space-y-6 p-6 border rounded-lg">
            <Label className="text-base font-semibold">Multiple Choice Options</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input {...register('options.a')} placeholder="Option A" />
                <Input {...register('options.b')} placeholder="Option B" />
                <Input {...register('options.c')} placeholder="Option C" />
                <Input {...register('options.d')} placeholder="Option D" />
            </div>
             <div className="space-y-2">
                <Label htmlFor="correct_answer">Correct Answer *</Label>
                <Controller
                    name="correct_answer"
                    control={control}
                    render={({ field }) => (
                         <Select onValueChange={field.onChange} value={field.value || ''}>
                            <SelectTrigger className="w-[220px]"><SelectValue placeholder="Select the correct option"/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="a">Option A</SelectItem>
                                <SelectItem value="b">Option B</SelectItem>
                                <SelectItem value="c">Option C</SelectItem>
                                <SelectItem value="d">Option D</SelectItem>
                            </SelectContent>
                        </Select>
                    )}
                />
                 {errors.correct_answer && <p className="text-sm text-red-600">{errors.correct_answer.message}</p>}
            </div>
        </div>
      ) : (
         <div className="space-y-6 p-6 border rounded-lg">
            <div>
                <Label htmlFor="code_stub" className="text-base font-semibold">Code Stub (Optional)</Label>
                <p className="text-sm text-muted-foreground mb-2">Provide starting code for the user.</p>
                <Controller
                    name="code_stub"
                    control={control}
                    render={({ field }) => (
                        <CodeEditor initialCode={field.value || ''} onChange={(value) => field.onChange(value)} />
                    )}
                />
            </div>
             <div>
                <Label htmlFor="correct_answer" className="text-base font-semibold">Correct Answer / Expected Output *</Label>
                 <p className="text-sm text-muted-foreground mb-2">For coding questions, this should be the exact expected output from running the solution code.</p>
                <Textarea id="correct_answer" {...register('correct_answer')} placeholder="Enter the exact expected output..." />
                {errors.correct_answer && <p className="text-sm text-red-600">{errors.correct_answer.message}</p>}
            </div>
        </div>
      )}

      {/* Explanation */}
      <div className="space-y-2">
        <Label htmlFor="explanation">Explanation</Label>
        <Textarea id="explanation" {...register('explanation')} placeholder="Explain why the answer is correct..." rows={4}/>
      </div>

      <div className="flex justify-end pt-4 border-t">
        <Button type="submit" disabled={isSaving} size="lg">
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Save className="mr-2 h-4 w-4" />
            {initialData ? 'Save Changes' : 'Create Question'}
        </Button>
      </div>
    </form> 
  );
}