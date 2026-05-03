// src/app/(app)/admin/topics/page.tsx
import { createServer } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tables } from "@/types/supabase";

// Define the shape of our topic data (skill_modules removed)
type TopicWithLanguage = Tables<"topics"> & {
  languages: { name: string } | null;
};

export default async function AdminTopicsPage() {
  const supabase = await createServer();

  const { data: topicsData, error } = await supabase
    .from("topics")
    .select(
      `
      *,
      languages ( name )
    `
    )
    .order("title");

  const topics = topicsData as TopicWithLanguage[] | null;

  return (
    <div className="container mx-auto py-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Manage Topics (Dusters)</CardTitle>
            <CardDescription>
              All the individual lessons (&quot;Dusters&quot;) in your database.
            </CardDescription>
          </div>
          <Button asChild>
            <Link href="/admin/topics/new">
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Topic
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {(!topics || topics.length === 0) ? (
            <p className="text-muted-foreground">No topics created yet.</p>
          ) : (
            <ul className="divide-y">
              {topics.map((topic) => (
                <li
                  key={topic.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <span className="font-medium">{topic.title}</span>
                    <div className="text-sm text-muted-foreground space-x-2">
                      <span>
                        Lang: {topic.languages?.name || "N/A"}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/admin/topics/${topic.id}/edit`}>
                      Edit
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}