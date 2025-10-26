// src/components/auth/ProfileDropdown.tsx (Updated with Contact Tab)
'use client';

import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Sun, Moon, LogOut, User as UserIcon, LifeBuoy, Mail, ExternalLink } from 'lucide-react';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import ReferralDialog from './ReferralDialog'; // 1. Import the new dialog
import { Gift } from 'lucide-react';
import { Linkedin, Instagram } from 'lucide-react'; // Import new icons

export default function ProfileDropdown() {
  const [user, setUser] = useState<User | null>(null);
  const { setTheme } = useTheme();
  const router = useRouter();
  const supabase = createClient();
  
  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    checkUser();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push('/login');
    router.refresh();
  };
  
  

  if (!user) {
    return <Button onClick={() => router.push('/login')}>Login</Button>;
  }

  const fallbackName = user.email?.charAt(0).toUpperCase() ?? 'U';
  const googleFormUrl = "https://forms.gle/phkBA2ty8zAKmams5"; // <-- REPLACE THIS

  return (
    <Dialog>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
            <Avatar>
              <AvatarImage src={user.user_metadata?.avatar_url} />
              <AvatarFallback>{fallbackName}</AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.user_metadata?.full_name || 'User'}</p>
              <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/profile"><UserIcon className="mr-2 h-4 w-4" />Profile</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
            <ReferralDialog>
                <div className="flex items-center w-full">
                    <Gift className="mr-2 h-4 w-4" />
                    <span>Refer a Friend</span>
                </div>
            </ReferralDialog>
          </DropdownMenuItem>
          <DialogTrigger asChild>
            <DropdownMenuItem>
              <LifeBuoy className="mr-2 h-4 w-4" />
              Support / Contact
            </DropdownMenuItem>
          </DialogTrigger>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setTheme('light')}><Sun className="mr-2 h-4 w-4" />Light Mode</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme('dark')}><Moon className="mr-2 h-4 w-4" />Dark Mode</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:bg-red-50 focus:text-red-600">
            <LogOut className="mr-2 h-4 w-4" />Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* --- UPDATED SUPPORT/CONTACT DIALOG --- */}
      <DialogContent className="sm:max-w-[480px]">
        <Tabs defaultValue="submit-request">
            <DialogHeader>
                <DialogTitle>Support & Contact</DialogTitle>
                <DialogDescription>
                    Have an issue, feedback, or a question? Let us know!
                </DialogDescription>
            </DialogHeader>
            <TabsList className="grid w-full grid-cols-2 mt-4">
                {/* Changed label */}
                <TabsTrigger value="submit-request">Submit Feedback</TabsTrigger>
                <TabsTrigger value="contact-details">Contact Details</TabsTrigger>
            </TabsList>

            {/* --- REPLACED FORM WITH LINK --- */}
            <TabsContent value="submit-request">
                <div className="py-4 space-y-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        We value your feedback! Click the button below to open our feedback form in a new tab. Tell us about bugs, suggest features, or share your thoughts.
                    </p>
                    <Button asChild>
                        <a href={googleFormUrl} target="_blank" rel="noopener noreferrer">
                            Open Feedback Form
                            <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                    </Button>
                </div>
                {/* Removed DialogFooter for this tab */}
            </TabsContent>
            {/* --- END OF REPLACEMENT --- */}

            <TabsContent value="contact-details">
                <div className="py-4 space-y-4">
                    <p className="text-sm text-muted-foreground">
                        For direct inquiries, you can reach out to us via email. We typically respond within 24-48 hours.
                    </p>
                    <div className="flex items-center gap-4 p-4 border rounded-md">
                        <Mail className="h-6 w-6 text-primary" />
                        <div>
                            <h3 className="font-semibold">Email Us</h3>
                            <a href="mailto:codita.team@gmail.com" className="text-primary hover:underline">
                                codita.team@gmail.com
                            </a>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 border rounded-md">
                        <Linkedin className="h-6 w-6 text-primary" />
                        <div>
                            <h3 className="font-semibold">LinkedIn</h3>
                            {/* Remember to add your actual LinkedIn URL */}
                            <a href="https://www.linkedin.com/company/codita" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                Follow our journey
                            </a>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 border rounded-md">
                        <Instagram className="h-6 w-6 text-primary" />
                        <div>
                            <h3 className="font-semibold">Instagram</h3>
                            <a href="https://www.instagram.com/codita.official" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                @codita.official
                            </a>
                        </div>
                    </div>
                </div>
            </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}