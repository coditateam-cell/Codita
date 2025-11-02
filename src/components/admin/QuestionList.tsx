// src/components/admin/QuestionList.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Edit, Code, FileText } from "lucide-react";

// Define the types passed from your page.tsx
type Topic = {
  id: string;
  title: string;
};

type Question = {
  id: string;
  question_text: string;
  question_type: "theory" | "coding";
  difficulty: "easy" | "medium" | "hard" | "god";
  topics: {
    id: string;
    title: string;
  } | null;
};

interface QuestionListProps {
  initialQuestions: Question[];
  topics: Topic[];
}

export default function QuestionList({
  initialQuestions,
  topics,
}: QuestionListProps) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [filterTopic, setFilterTopic] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Filter logic
  const filteredQuestions = questions
    .filter((q) => {
      // Filter by selected topic
      if (filterTopic === "all") return true;
      return q.topics?.id === filterTopic;
    })
    .filter((q) => {
      // Filter by search term (in question text)
      if (searchTerm === "") return true;
      return q.question_text.toLowerCase().includes(searchTerm.toLowerCase());
    });

  return (
    <div className="space-y-4">
      {/* --- Filter Bar --- */}
      <div className="flex flex-col md:flex-row gap-2">
        <Input
          placeholder="Search by question text..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-grow"
        />
        <Select value={filterTopic} onValueChange={setFilterTopic}>
          <SelectTrigger className="w-full md:w-[300px]">
            <SelectValue placeholder="Filter by topic..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Topics</SelectItem>
            {topics.map((topic) => (
              <SelectItem key={topic.id} value={topic.id}>
                {topic.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* --- Question List --- */}
      <div className="border rounded-lg">
        <ul className="divide-y">
          {filteredQuestions.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground">
              No questions found.
            </p>
          ) : (
            filteredQuestions.map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between p-4"
              >
                <div className="flex items-start gap-3">
                  {q.question_type === "coding" ? (
                    <Code className="h-5 w-5 mt-1 text-primary" />
                  ) : (
                    <FileText className="h-5 w-5 mt-1 text-muted-foreground" />
                  )}
                  <div>
                    <p className="font-medium line-clamp-2">
                      {q.question_text}
                    </p>
                    <div className="text-sm text-muted-foreground space-x-2">
                      <span>Topic: {q.topics?.title || "N/A"}</span>
                      <span>|</span>
                      <span className="capitalize">Diff: {q.difficulty}</span>
                    </div>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/admin/questions/${q.id}/edit`}>
                    <Edit className="h-3 w-3 mr-2" />
                    Edit
                  </Link>
                </Button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}