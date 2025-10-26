// src/app/profile/page.tsx (Updated)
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
} from "@/components/ui/alert-dialog";
import { Loader2, BrainCircuit } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


// Unused options are removed for cleanliness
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
    knowledge_level?: number | string;
    primary_goal?: string;
};

// FIX: Define type for the update payload
type ProfileUpdatePayload = {
    fullName?: string;
    username?: string;
    learningStyle?: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Partial<ProfileData>>({});
  const [initialProfile, setInitialProfile] = useState<Partial<ProfileData>>({});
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
          .select('full_name, username, avatar_url, learning_style, knowledge_level, primary_goal')
          .eq('id', user.id)
          .single();
        
        const initial = {
            full_name: profileData?.full_name || '',
            username: profileData?.username || '',
            avatar_url: profileData?.avatar_url || '',
            learning_style: profileData?.learning_style || 'step-by-step',
            knowledge_level: profileData?.knowledge_level, // Store initial values
            primary_goal: profileData?.primary_goal,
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
    setIsSaving(true);
    if (newAvatarFile) { /* ... (avatar upload logic is unchanged) ... */ }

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

  // --- NEW: Function to navigate to onboarding ---
  const handleChangeLearningPath = () => {
    // Simply navigate the user to the onboarding page
    router.push('/onboarding');
  };
  // --- END NEW FUNCTION ---

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    const deletePromise = fetch('/api/profile/delete-account', { method: 'DELETE' });

    toast.promise(deletePromise, {
      loading: 'Deleting your account...',
      success: async (res) => {
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Deletion failed.');
        }
        // Sign out client-side after successful backend deletion
        await supabase.auth.signOut();
        router.push('/'); // Redirect to homepage
        router.refresh(); // Ensure layout updates
        return 'Account deleted successfully.';
      },
      error: (err) => `Error: ${err.message || 'Could not delete account.'}`,
      finally: () => setIsDeleting(false),
    });
  };
  // --- END NEW HANDLER ---
  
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
            <CardHeader><CardTitle>Public Profile</CardTitle><CardDescription>This information will be displayed on the leaderboard.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                    <Avatar className="w-24 h-24"><AvatarImage src={profile.avatar_url} key={profile.avatar_url} /><AvatarFallback className="text-3xl">{fallbackName}</AvatarFallback></Avatar>
                      {/* <input type="file" ref={avatarInputRef} onChange={handleAvatarSelect} className="hidden" accept="image/png, image/jpeg" /> */}
                      {/* <Button variant="outline" onClick={() => avatarInputRef.current?.click()} disabled={isUploading}>{isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4"/>} Change Photo</Button> */}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2"><Label htmlFor="fullName">Full Name</Label><Input id="fullName" value={profile.full_name || ''} onChange={(e) => handleFieldChange('full_name', e.target.value)} /></div>
                    <div className="space-y-2"><Label htmlFor="username">Username</Label><Input id="username" value={profile.username || ''} onChange={(e) => handleFieldChange('username', e.target.value)} /></div>
                </div>
            </CardContent>
        </Card>

        <Card>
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

        <Card>
            <CardHeader>
                <CardTitle>Learning Path</CardTitle>
                <CardDescription>Adjust your knowledge level or primary goal to refine your roadmap.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <p className="text-sm text-muted-foreground max-w-md">
                        Don&apos;t worry, changing your path won&apos;t affect your completed topics, statistics, or XP. It only updates your future learning plan.
                    </p>
                    <Button
                        variant="outline"
                        onClick={handleChangeLearningPath}
                        disabled={isLoading} // Disable while loading initial data
                    >
                        <BrainCircuit className="mr-2 h-4 w-4" />
                        Change Knowledge & Goal
                    </Button>
                </div>
            </CardContent>
        </Card>


        {/* --- NEW: Danger Zone Card --- */}
        <Card className="border-destructive">
            <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle></CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <p className="font-semibold">Delete Account</p>
                        <p className="text-sm text-muted-foreground">Permanently delete your account and all associated data. This action cannot be undone.</p>
                    </div>
                    {/* Use AlertDialogTrigger to open the confirmation */}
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
                                {/* AlertDialogAction triggers the delete handler */}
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