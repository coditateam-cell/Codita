// src/app/(app)/profile/page.tsx (Upgraded with Confirmation)
'use client';

import { useState, useEffect} from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toaster, toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"; // This is already imported
import { Loader2, BrainCircuit, BookMarked } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const styleOptions = [
  { id: 'step-by-step', title: 'Step-by-Step' },
  { id: 'in-depth', title: 'In-Depth & Detailed' },
  { id: 'concise', title: 'Concise & To-the-Point' },
  { id: 'hands-on', title: 'Hands-On & Challenge-Based' },
];

type ProfileData = {
    full_name: string;
    username: string;
    avatar_url: string;
    learning_style: string;
};

type ActiveCourse = {
    title: string;
} | null;

type ProfileUpdatePayload = {
    fullName?: string;
    username?: string;
    learningStyle?: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Partial<ProfileData>>({});
  const [initialProfile, setInitialProfile] = useState<Partial<ProfileData>>({});
  const [activeCourse, setActiveCourse] = useState<ActiveCourse>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [newAvatarFile] = useState<File | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, username, avatar_url, learning_style, active_course_id')
          .eq('id', user.id)
          .single();
        
        if (profileData?.active_course_id) {
            const { data: courseData } = await supabase
                .from('career_paths')
                .select('title')
                .eq('id', profileData.active_course_id)
                .single();
            if (courseData) {
                setActiveCourse(courseData);
            }
        }
        
        const initial = {
            full_name: profileData?.full_name || '',
            username: profileData?.username || '',
            avatar_url: profileData?.avatar_url || '',
            learning_style: profileData?.learning_style || 'step-by-step',
        };
        setProfile(initial);
        setInitialProfile(initial);
      }
      setIsLoading(false);
    };
    fetchProfile();
  }, [supabase]);

  const handleFieldChange = (field: keyof ProfileData, value: string) => setProfile(prev => ({ ...prev, [field]: value }));
  
  const handleSaveChanges = async () => {
    // ... (Your save logic is correct and unchanged)
    setIsSaving(true);
    const payload: ProfileUpdatePayload = {};
    if (profile.full_name !== initialProfile.full_name) payload.fullName = profile.full_name;
    if (profile.username !== initialProfile.username) payload.username = profile.username;
    if (profile.learning_style !== initialProfile.learning_style) payload.learningStyle = profile.learning_style;
    if (Object.keys(payload).length > 0) {
        const profilePromise = fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        toast.promise(profilePromise, {
            loading: 'Saving profile changes...',
            success: 'Profile updated!',
            error: (err) => `Failed to save: ${err.message || 'An error occurred.'}`,
        });
        await profilePromise;
    }
    setInitialProfile(profile);
    router.refresh();
    setIsSaving(false);
  };

  const handleChangeLearningPath = () => {
    router.push('/courses');
  };

  const handleDeleteAccount = async () => {
    // ... (Your delete logic is correct and unchanged)
    setIsDeleting(true);
    const deletePromise = fetch('/api/profile/delete-account', { method: 'DELETE' });
    toast.promise(deletePromise, {
      loading: 'Deleting your account...',
      success: async (res) => {
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Deletion failed.');
        }
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
        return 'Account deleted successfully.';
      },
      error: (err) => `Error: ${err.message || 'Could not delete account.'}`,
      finally: () => setIsDeleting(false),
    });
  };
  
  const isProfileChanged = JSON.stringify(profile) !== JSON.stringify(initialProfile);

  if (isLoading) return <div className="flex justify-center items-center h-[50vh]"><Loader2 className="animate-spin h-8 w-8 text-muted-foreground" /></div>;

  const fallbackName = profile.full_name?.charAt(0).toUpperCase() ?? user?.email?.charAt(0).toUpperCase() ?? 'U';

  return (
    <div className="container mx-auto p-4 md:p-8">
      <Toaster richColors />
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account and learning preferences.</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-8">
        <Card>
            {/* ... Public Profile Card (unchanged) ... */}
            <CardHeader><CardTitle>Public Profile</CardTitle><CardDescription>This information will be displayed on the leaderboard.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                    <Avatar className="w-24 h-24"><AvatarImage src={profile.avatar_url} key={profile.avatar_url} /><AvatarFallback className="text-3xl">{fallbackName}</AvatarFallback></Avatar>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="fullName">Full Name</Label><Input id="fullName" value={profile.full_name || ''} onChange={(e) => handleFieldChange('full_name', e.target.value)} /></div>
                    <div className="space-y-2"><Label htmlFor="username">Username</Label><Input id="username" value={profile.username || ''} onChange={(e) => handleFieldChange('username', e.target.value)} /></div>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Learning Path</CardTitle>
                <CardDescription>Your currently active career path.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                        <BookMarked className="h-6 w-6 text-primary" />
                        <div>
                            <p className="text-sm text-muted-foreground">Active Course</p>
                            <p className="font-semibold text-lg">{activeCourse?.title || "No course selected"}</p>
                        </div>
                    </div>

                    {/* --- START OF YOUR REQUESTED DIALOG --- */}
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                                variant="outline"
                                disabled={isLoading}
                            >
                                <BrainCircuit className="mr-2 h-4 w-4" />
                                {activeCourse ? "Change Learning Path" : "Choose a Learning Path"}
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Change Your Learning Path?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will take you to the course catalog where you can select a new learning path.
                                    <br/><br/>
                                    Don&apos;t worry! All progress and XP from your current course will be saved. You can always switch back.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleChangeLearningPath}>
                                    Continue to Courses
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                    {/* --- END OF YOUR REQUESTED DIALOG --- */}

                </div>
                <p className="text-sm text-muted-foreground mt-4 max-w-md">
                    Changing your path won&apos;t affect your completed topics, statistics, or total XP.
                </p>
            </CardContent>
        </Card>

        <Card>
            {/* ... Learning Preferences Card (unchanged) ... */}
            <CardHeader><CardTitle>Learning Preferences</CardTitle><CardDescription>This helps tailor the content you see.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label>Preferred Learning Style</Label>
                    <Select value={profile.learning_style} onValueChange={(val) => handleFieldChange('learning_style', val)}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>{styleOptions.map(opt => <SelectItem key={opt.id} value={opt.id}>{opt.title}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>

        <Card className="border-destructive">
            {/* ... Danger Zone Card (unchanged) ... */}
            <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle></CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <p className="font-semibold">Delete Account</p>
                        <p className="text-sm text-muted-foreground">Permanently delete your account and all associated data. This action cannot be undone.</p>
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" disabled={isDeleting}>
                                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Delete Account
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your Codita account, including all your progress, XP, notes, and saved items.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAccount} disabled={isDeleting}>
                                     {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                     Yes, delete my account
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </CardContent>
        </Card>

        <div className="flex justify-end pt-4 border-t">
            <Button onClick={handleSaveChanges} disabled={!isProfileChanged || isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save Changes</Button>
        </div>
      </div>
    </div>
  );
}