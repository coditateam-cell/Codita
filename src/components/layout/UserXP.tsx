// src/components/layout/UserXP.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner'; // 1. Import toast

export default function UserXP() {
  const [xp, setXp] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    let initialXpFetched = false; // Flag to track initial fetch

    const fetchInitialXp = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('xp')
          .eq('id', user.id)
          .single();

        if (profile) {
          const currentXp = profile.xp || 0;
          setXp(currentXp);
          // Set initial lastXp value inside the effect
          // This logic is now handled implicitly by the subscription logic below
          initialXpFetched = true;
        }
      }
    };

    fetchInitialXp();

    const channel = supabase
      .channel('profile-xp-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles' },
        (payload) => {
          const newXp = (payload.new as { xp: number }).xp;
          const oldXp = (payload.old as { xp: number })?.xp ?? newXp; // Get old value if available

          // Show toast only after initial fetch and if XP increased
          if (initialXpFetched && newXp > oldXp) {
              const diff = newXp - oldXp;
              toast.success(`+${diff} XP Awarded! 🎉`);
          }

          setXp(newXp);
          initialXpFetched = true; // Ensure flag is set after first update too
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // No dependencies needed here

  return (
    <div className="flex items-center gap-2 font-semibold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-full">
      <Trophy className="h-4 w-4" />
      <motion.span key={xp} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        {xp}
      </motion.span>
    </div>
  );
}