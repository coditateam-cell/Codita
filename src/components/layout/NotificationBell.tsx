// src/components/layout/NotificationBell.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { createClient } from '@/lib/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

type Notification = {
  id: number;
  title: string;
  body: string;
  link_href: string | null;
  is_read: boolean;
  created_at: string;
};

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('/api/notifications');
        const data = await response.json();
        if (response.ok) {
          setNotifications(data);
        }
      } catch (error) {
        console.error("Failed to fetch notifications", error);
      }
    };

    fetchNotifications();

    const supabase = createClient();
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const newNotification = payload.new as Notification;
          
          // 2. Add the new notification to the top of the list
          setNotifications((prev) => [newNotification, ...prev]);

          // 3. --- THIS IS THE FIX ---
          // Show a toast message for the new notification
          toast.success(newNotification.title, {
            description: newNotification.body,
          });
          // --- END OF FIX ---
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    // Optimistic UI update
    const previousNotifications = [...notifications];
    setNotifications(notifications.map(n => ({ ...n, is_read: true })));

    try {
      await fetch('/api/notifications/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}), // Empty body marks all as read
      });
    } catch (error) {
      // Rollback on error
      setNotifications(previousNotifications);
      console.error("Failed to mark all as read", error);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between p-3 border-b">
          <h3 className="font-semibold text-sm">Notifications</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="mr-2 h-4 w-4" />
            Mark all as read
          </Button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length > 0 ? (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-3 border-b last:border-none ${
                  !notif.is_read ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                }`}
              >
                <p className="font-semibold text-sm">{notif.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{notif.body}</p>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true })}
                  </p>
                  {notif.link_href && (
                    <Link href={notif.link_href}>
                        <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setIsOpen(false)}>
                            View
                        </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No notifications yet.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}