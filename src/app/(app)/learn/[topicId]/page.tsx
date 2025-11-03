// src/app/learn/[topicId]/page.tsx (Corrected)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import LearnPageClient from '../LearnPageClient';
import TopicPageClient, { type TopicPageClientProps } from '../TopicPageClient'; // Import component and props type
import { SupabaseClient } from '@supabase/supabase-js';
import type { Question } from '../TopicPageClient'; // KEEP OR ADD THIS LINE


type ContentBlock = {
    id: string;
    learning_style: string;
    [key: string]: unknown; // Allows for other properties
};

// This type is now more flexible to handle both object and array from Supabase
type RoadmapItem = {
    sequence: number;
    topics: { id: string; title: string; } | { id: string; title: string; }[] | null;
};



type TestQuestionItem = {
     questions: Question | null; // Define a specific Question type if possible
 };

 // FIX: Define the expected shape of the data returned by the 'tests' query
type TestQueryResult = {
    test_questions: TestQuestionItem[] | null;
} | null;

// --- Dedicated Data Fetching Function ---
async function getTopicPageData(supabase: SupabaseClient, topicId: string, userId: string) {
    const [
        topicRes,
        contentBlocksRes,
        topicProgressRes,
        roadmapRes,
        assignmentQuestionsRes,
        basicTestQuestionsRes,
        advancedTestQuestionsRes,
        profileRes
    ] = await Promise.all([
        // --- 1. Fetch Topic with its language ---
        supabase.from('topics').select('id, title, has_assignment, has_test, mark_complete, languages(name, version)').eq('id', topicId).single(),
        supabase.from('content_blocks').select('*').eq('topic_id', topicId).order('order_number'),
        supabase.from('user_topic_progress').select('*').eq('user_id', userId).eq('topic_id', topicId).single(),
        supabase.from('user_roadmap_topics').select('sequence, topics(id, title)').eq('user_id', userId).order('sequence'),
        // --- 2. Fetch Questions with their languages ---
        supabase.from('tests').select('test_questions(questions(*, languages(name, version)))').eq('topic_id', topicId).eq('test_type', 'assignment').single(),
        supabase.from('tests').select('test_questions(questions(*, languages(name, version)))').eq('topic_id', topicId).eq('test_type', 'basic').single(),
        supabase.from('tests').select('test_questions(questions(*, languages(name, version)))').eq('topic_id', topicId).eq('test_type', 'advanced').single(),
        supabase.from('profiles').select('learning_style').eq('id', userId).single()
    ]);

    if (topicRes.error || !topicRes.data) {
        return { notFound: true, data: null };
    }

    const learningStyle = profileRes.data?.learning_style || 'step-by-step';
    const contentBlocks = contentBlocksRes.data?.filter((block: ContentBlock) => block.learning_style === learningStyle) || [];
    
    const assignmentQuestionsData = assignmentQuestionsRes.data as TestQueryResult;
    const assignmentQuestions: Question[] =
        assignmentQuestionsData?.test_questions
            ?.map((item: TestQuestionItem) => item.questions)
            .filter((q): q is Question => q !== null)
        ?? [];

    const basicTestQuestionsData = basicTestQuestionsRes.data as TestQueryResult;
    const basicTestQuestions: Question[] =
        basicTestQuestionsData?.test_questions
            ?.map((item: TestQuestionItem) => item.questions)
            .filter((q): q is Question => q !== null)
        ?? [];

    const advancedTestQuestionsData = advancedTestQuestionsRes.data as TestQueryResult;
    const advancedTestQuestions: Question[] =
        advancedTestQuestionsData?.test_questions
            ?.map((item: TestQuestionItem) => item.questions)
            .filter((q): q is Question => q !== null)
        ?? [];
    
    // --- THIS IS THE FIX ---
    // This robust function handles cases where Supabase returns a single object or an array for the 'topics' join.
    const getTopicFromRoadmapItem = (item: RoadmapItem | undefined) => {
        if (!item || !item.topics) return null;
        return Array.isArray(item.topics) ? item.topics[0] : item.topics;
    };
    
    const roadmap = (roadmapRes.data as RoadmapItem[]) || [];
    const currentTopicIndex = roadmap.findIndex((item: RoadmapItem) => getTopicFromRoadmapItem(item)?.id === topicId);
    
    const rawTopic = topicRes.data;
    const normalizedTopic = {
        ...rawTopic,
        // Supabase may return languages as an array from the join; normalize to a single object with strings
        languages: Array.isArray(rawTopic?.languages)
            ? (rawTopic.languages[0] ?? { name: '', version: '' })
            : (rawTopic?.languages ?? { name: '', version: '' })
    };

    return {
        notFound: false,
        data: {
            topic: normalizedTopic,
            contentBlocks,
            assignmentQuestions,
            testQuestions: basicTestQuestions,
            advancedTestQuestions,
            topicProgress: topicProgressRes.data,
            previousTopic: currentTopicIndex > 0 ? getTopicFromRoadmapItem(roadmap[currentTopicIndex - 1]) : null,
            nextTopic: currentTopicIndex > -1 && currentTopicIndex < roadmap.length - 1 ? getTopicFromRoadmapItem(roadmap[currentTopicIndex + 1]) : null
        }
    };
}

// --- The Page Component ---
export default async function TopicPage({ params }: { params: Promise<{ topicId: string }> }) {
    const { topicId } = await params;
    const supabase = await createServer();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        notFound();
    }
    
    const { notFound: isNotFound, data: pageData } = await getTopicPageData(supabase, topicId, user.id);
    if (isNotFound || !pageData) {
        notFound();
    }

    return (
        <LearnPageClient>
            <TopicPageClient
                topic={pageData.topic}
                contentBlocks={pageData.contentBlocks}
                assignmentQuestions={pageData.assignmentQuestions}
                testQuestions={pageData.testQuestions}
                advancedTestQuestions={pageData.advancedTestQuestions}
                topicProgress={pageData.topicProgress}
                previousTopic={pageData.previousTopic}
                nextTopic={pageData.nextTopic}
            />
        </LearnPageClient>
    );
}