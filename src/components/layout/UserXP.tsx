// src/components/layout/UserXP.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner'; // 1. Import toast

export default function UserXP() {
  const [xp, setXp] = useState(0);
  const [lastXp, setLastXp] = useState(0);

  useEffect(() => {
    const supabase = createClient();

    const fetchInitialXp = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('xp')
          .eq('id', user.id)
          .single();

        if (profile) {
          setXp(profile.xp || 0);
          setLastXp(profile.xp || 0);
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
          
          // 2. Check if XP has increased and show a toast
          setLastXp((currentLastXp) => {
            if (newXp > currentLastXp) {
              const diff = newXp - currentLastXp;
              toast.success(`+${diff} XP Awarded! 🎉`);
            }
            return newXp; // Update lastXp for the next change
          });

          setXp(newXp);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []); // lastXp is intentionally not in the dependency array

  // Animate the change (this effect is no longer needed)
  // useEffect(() => {
  //   if (xp !== lastXp) {
  //     setLastXp(xp);
  //   }
  // }, [xp, lastXp]);

  return (
    <div className="flex items-center gap-2 font-semibold text-amber-500 bg-amber-500/10 px-3 py-1.5 rounded-full">
      <Trophy className="h-4 w-4" />
      <motion.span key={xp} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        {xp}
      </motion.span>
    </div>
  );
}