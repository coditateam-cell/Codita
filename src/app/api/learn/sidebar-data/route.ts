import { createServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// These types must match the client
type SkillModule = { id: string; name: string; order_number: number };
type TopicWithModuleId = {
  id: string;
  title: string;
  order_number: number;
  skill_module_id: string | null;
};
export type GroupedTopics = {
  skill_module_name: string;
  topics: { id: string; title: string; order_number: number }[];
  skill_module_order: number;
};
type UserProgress = { topic_id: string; level: string };

export async function GET() {
  const supabase = await createServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Get Active Course ID (Needed for module structure)
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('active_course_id')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData || !profileData.active_course_id) {
      throw new Error('No active course found for user.');
    }
    const activeCourseId = profileData.active_course_id;

    // --- START OF FIX ---
    // 2. Get Roadmap from the LIVE TABLE instead of the static enrollment array.
    // This ensures that any customized/added topics appear immediately.
    const { data: roadmapData, error: roadmapError } = await supabase
      .from('user_roadmap_topics')
      .select('topic_id, sequence')
      .eq('user_id', user.id)
      .order('sequence', { ascending: true }); // Respect the user's custom order

    if (roadmapError) throw roadmapError;

    if (!roadmapData || roadmapData.length === 0) {
      return NextResponse.json({ groupedTopics: [], userProgress: [] });
    }

    const topicIds = roadmapData.map(r => r.topic_id);
    // --- END OF FIX ---

    // 3a. Fetch Topics details
    const { data: topicsData, error: topicsError } = await supabase
      .from('topics')
      .select('id, title, order_number, skill_module_id')
      .in('id', topicIds);

    if (topicsError) throw topicsError;

    // 3b. Fetch Skill Modules structure
    const { data: modulesData, error: modulesError } = await supabase
      .from('career_path_skill_modules')
      .select('sequence_in_path, skill_modules ( id, name )')
      .eq('path_id', activeCourseId)
      .order('sequence_in_path', { ascending: true });

    if (modulesError) throw modulesError;

    // 4. Fetch Progress
    const { data: progressData, error: progressError } = await supabase
      .from('user_topic_progress')
      .select('topic_id, level')
      .eq('user_id', user.id);

    if (progressError) throw progressError;

    // --- Processing Logic ---

    // Create a map for modules
    const moduleMap = new Map(
      modulesData.map((item) => {
        const skillModule = Array.isArray(item.skill_modules)
          ? item.skill_modules[0]
          : item.skill_modules;
        
        return [
          skillModule.id,
          {
            id: skillModule.id,
            name: skillModule.name,
            order_number: item.sequence_in_path,
          },
        ];
      })
    );

    const defaultModule = {
      id: 'unknown',
      name: 'Miscellaneous',
      order_number: 999,
    };

    const topicMap = new Map(topicsData.map((topic) => [topic.id, topic]));
    
    // Map using the topicIds from the roadmap to preserve the correct sequence
    const sortedTopics = topicIds
      .map((id) => topicMap.get(id))
      .filter(Boolean) as TopicWithModuleId[];

    const groups = sortedTopics.reduce((acc, topic) => {
      const skillModule =
        moduleMap.get(topic.skill_module_id || '') || defaultModule;
      
      let group = acc.find((g) => g.skill_module_name === skillModule.name);

      if (group) {
        group.topics.push({
          id: topic.id,
          title: topic.title,
          order_number: topic.order_number,
        });
      } else {
        acc.push({
          skill_module_name: skillModule.name,
          topics: [
            {
              id: topic.id,
              title: topic.title,
              order_number: topic.order_number,
            },
          ],
          skill_module_order: skillModule.order_number,
        });
      }
      return acc;
    }, [] as GroupedTopics[]);

    groups.sort((a, b) => a.skill_module_order - b.skill_module_order);

    return NextResponse.json({
      groupedTopics: groups,
      userProgress: progressData || [],
    });
  } catch (error) {
    console.error('Error in /api/learn/sidebar-data:', error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}