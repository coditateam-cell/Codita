// src/components/providers/ActivityTracker.tsx
'use client';

import { useEffect, useRef } from 'react';

// The key for storing unsynced time in the browser's local storage
const ACTIVITY_STORAGE_KEY = 'mentora-activity-log';
// How often to sync with the backend (in milliseconds)
const SYNC_INTERVAL = 30000; // 30 seconds

export default function ActivityTracker() {
    const lastSyncTime = useRef<number>(Date.now());

    // This function sends the stored activity to your backend
    const syncActivity = async () => {
        const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);
        if (!stored) return;

        const activityLog: Record<string, number> = JSON.parse(stored);
        localStorage.removeItem(ACTIVITY_STORAGE_KEY); // Clear immediately to prevent double-syncing

        for (const [date, duration] of Object.entries(activityLog)) {
            if (duration > 0) {
                await fetch('/api/activity-log', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ date, duration: Math.round(duration) }),
                });
            }
        }
        lastSyncTime.current = Date.now();
    };

    useEffect(() => {
        let timer: NodeJS.Timeout | null = null;

        const track = () => {
            const today = new Date().toISOString().split('T')[0];
            const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);
            const activityLog: Record<string, number> = stored ? JSON.parse(stored) : {};
            activityLog[today] = (activityLog[today] || 0) + 1;
            localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityLog));

            // Sync with backend periodically
            if (Date.now() - lastSyncTime.current > SYNC_INTERVAL) {
                syncActivity();
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                if (timer) clearInterval(timer);
                syncActivity(); // Sync when user switches away
            } else {
                if (timer) clearInterval(timer);
                timer = setInterval(track, 1000);
            }
        };

        if (document.visibilityState === 'visible') {
            timer = setInterval(track, 1000);
        }

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('beforeunload', syncActivity); // Sync when user closes the tab

        return () => {
            if (timer) clearInterval(timer);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('beforeunload', syncActivity);
            syncActivity(); // Final sync on component unmount
        };
    }, []);

    return null; // This component renders nothing
}