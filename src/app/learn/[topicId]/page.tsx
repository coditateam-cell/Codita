// src/app/learn/[topicId]/page.tsx (Corrected)
import { createServer } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import LearnPageClient from '../LearnPageClient';
import TopicPageClient from '../TopicPageClient';
import { SupabaseClient } from '@supabase/supabase-js';

// --- Define types to help TypeScript ---
type ContentBlock = {
    id: string;
    learning_style: string;
    [key: string]: any; // Allows for other properties
};

type RoadmapItem = {
    sequence: number;
    topics: { id: string; title: string; }[] | null; // Changed to an array of objects
};


// --- Dedicated Data Fetching Function ---
async function getTopicPageData(supabase: SupabaseClient, topicId: string, userId: string) {
    const [
        topicRes,
        contentBlocksRes,
        topicProgressRes,
        roadmapRes,
        assignmentQuestionsRes,
        basicTestQuestionsRes,
        profileRes
    ] = await Promise.all([
        supabase.from('topics').select('id, title, has_assignment, has_test').eq('id', topicId).single(),
        supabase.from('content_blocks').select('*').eq('topic_id', topicId).order('order_number'),
        supabase.from('user_topic_progress').select('*').eq('user_id', userId).eq('topic_id', topicId).single(),
        supabase.from('user_roadmap_topics').select('sequence, topics(id, title)').eq('user_id', userId).order('sequence'),
        supabase.from('tests').select('test_questions(questions(*))').eq('topic_id', topicId).eq('test_type', 'assignment').single(),
        supabase.from('tests').select('test_questions(questions(*))').eq('topic_id', topicId).eq('test_type', 'basic').single(),
        supabase.from('profiles').select('learning_style').eq('id', userId).single()
    ]);

    if (topicRes.error || !topicRes.data) {
        return { notFound: true, data: null };
    }

    const learningStyle = profileRes.data?.learning_style || 'step-by-step';
    const contentBlocks = contentBlocksRes.data?.filter((block: ContentBlock) => block.learning_style === learningStyle) || [];
    
    const assignmentQuestions = assignmentQuestionsRes.data?.test_questions.map((item: any) => item.questions).filter(Boolean) || [];
    const basicTestQuestions = basicTestQuestionsRes.data?.test_questions.map((item: any) => item.questions).filter(Boolean) || [];
    
    const roadmap = (roadmapRes.data as { sequence: number; topics: {id: string; title: string}[] | null }[]) || [];
    const currentTopicIndex = roadmap.findIndex((item: RoadmapItem) => item.topics?.[0]?.id === topicId);
    const getTopicFromRoadmapItem = (item: RoadmapItem | undefined) => {
    if (!item || !item.topics || item.topics.length === 0) return null;
    return item.topics[0]; // Always take the first topic from the array
};
    return {
        notFound: false,
        data: {
            topic: topicRes.data,
            contentBlocks,
            assignmentQuestions,
            testQuestions: basicTestQuestions,
            topicProgress: topicProgressRes.data,
            previousTopic: currentTopicIndex > 0 ? getTopicFromRoadmapItem(roadmap[currentTopicIndex - 1]) : null,
            nextTopic: currentTopicIndex < roadmap.length - 1 ? getTopicFromRoadmapItem(roadmap[currentTopicIndex + 1]) : null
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
                topicProgress={pageData.topicProgress}
                previousTopic={pageData.previousTopic}
                nextTopic={pageData.nextTopic}
            />
        </LearnPageClient>
    );
}