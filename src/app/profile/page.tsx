// src/app/profile/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Toaster, toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function ProfilePage() {
  const [fullName, setFullName] = useState('');
  const [initialName, setInitialName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).single();
        if (profile) {
          setFullName(profile.full_name || '');
          setInitialName(profile.full_name || '');
        }
      }
      setIsLoading(false);
    };
    fetchProfile();
  }, []);
  
  const handleUpdateProfile = async () => {
    setIsSaving(true);
    const response = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName }),
    });
    if (response.ok) {
      toast.success('Profile updated!');
      setInitialName(fullName);
    } else {
      toast.error('Failed to update profile.');
    }
    setIsSaving(false);
  };

  if (isLoading) return <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="container mx-auto p-6 lg:p-8">
      <Toaster richColors />
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Update your name and account settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <Button onClick={handleUpdateProfile} disabled={isSaving || fullName === initialName}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}