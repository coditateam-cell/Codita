// src/components/admin/QuestionList.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Define types for our data
type Topic = { id: string; title: string; };
type Question = {
    id: string;
    question_text: string;
    question_type: string;
    difficulty: string;
    topics: Topic | null;
};

interface QuestionListProps {
    initialQuestions: Question[];
    topics: Topic[];
}

export default function QuestionList({ initialQuestions, topics }: QuestionListProps) {
    const [filterTopic, setFilterTopic] = useState<string>('all');

    const filteredQuestions = filterTopic === 'all'
        ? initialQuestions
        : initialQuestions.filter(q => q.topics?.id === filterTopic);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <p className="text-sm font-medium">Filter by Topic:</p>
                <Select value={filterTopic} onValueChange={setFilterTopic}>
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select a topic" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Topics</SelectItem>
                        {topics.map(topic => (
                            <SelectItem key={topic.id} value={topic.id}>
                                {topic.title}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="border rounded-md">
                {filteredQuestions.map(question => (
                    <div key={question.id} className="flex justify-between items-center p-3 border-b last:border-none">
                        <div>
                            <p className="font-semibold line-clamp-1">{question.question_text}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span className="px-2 py-0.5 bg-secondary rounded-full">{question.question_type}</span>
                                <span className="px-2 py-0.5 bg-secondary rounded-full">{question.difficulty}</span>
                            </div>
                        </div>
                        <Link href={`/admin/questions/${question.id}/edit`}>
                            <Button variant="outline" size="sm">Edit</Button>
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}