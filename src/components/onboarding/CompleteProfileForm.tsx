// src/components/onboarding/CompleteProfileForm.tsx (Corrected Centering)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import Image from 'next/image';

const universityOptions = [
    'None', 'Gujarat Technological University', 'Nirma University',
    'LDRP Institute of Technology and Research', 'Ahmedabad Institute of Technology',
    'Pandit Deendayal Energy University', 'Ahmedabad University', 'DA-IICT',
    'Dharmsinh Desai University', 'L.D.College Of Engineering', 'Parul University',
    'Vishwakarma Government Engineering College'
];

export default function CompleteProfileForm() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [university, setUniversity] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || !university) {
            toast.error("Please fill out all fields.");
            return;
        }
        setIsLoading(true);

        const response = await fetch('/api/complete-profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, university }),
        });

        const data = await response.json();

        if (response.ok) {
            toast.success("Profile created! Let's personalize your learning path.");
            router.push('/onboarding');
        } else {
            toast.error(data.error || "An error occurred.");
        }

        setIsLoading(false);
    };

    // --- REMOVED the outer <main> tag and redundant <motion.div> ---
    return (
        
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-full max-w-md" // Keep width constraint
        >
            <Card className="w-full shadow-xl bg-white/90  dark:bg-gray-900"> {/* Card is now the top-level element */}
                <CardHeader>

                    
                    
                    <CardTitle className="text-2xl">Welcome to Codita!</CardTitle>
                    <CardDescription>Just one more step to get started. Let's create your profile.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                placeholder="e.g., code_master_007"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                minLength={3}
                            />
                            <p className="text-xs text-muted-foreground">This will be your unique public name on Codita.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="university">University / College</Label>
                            <Select onValueChange={setUniversity} value={university}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select your university" />
                                </SelectTrigger>
                                <SelectContent>
                                    {universityOptions.map(uni => (
                                        <SelectItem key={uni} value={uni}>{uni}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Continue
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </motion.div>
    );
    // --- END OF CHANGES ---
}