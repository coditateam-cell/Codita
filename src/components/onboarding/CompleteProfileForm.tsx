// src/components/onboarding/CompleteProfileForm.tsx (Fetch from API)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Check, ChevronsUpDown, AlertCircle } from 'lucide-react'; // Import AlertCircle
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from '@/lib/utils';

// Type for fetched university data
type UniversityOption = {
    id: string; // UUID from database
    name: string; // Display name
};

export default function CompleteProfileForm() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    // --- State Updates ---
    const [universityOptions, setUniversityOptions] = useState<UniversityOption[]>([]);
    const [universityValue, setUniversityValue] = useState(''); // Stores selected ID or 'other'/'none'
    const [otherUniversityName, setOtherUniversityName] = useState('');
    const [isLoading, setIsLoading] = useState(false); // For form submission
    const [isFetchingUniversities, setIsFetchingUniversities] = useState(true); // For initial load
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [comboboxOpen, setComboboxOpen] = useState(false);
    // --- End State Updates ---

    // --- Fetch Universities ---
    useEffect(() => {
        const fetchUniversities = async () => {
            setIsFetchingUniversities(true);
            setFetchError(null);
            try {
                const response = await fetch('/api/universities');
                if (!response.ok) {
                    throw new Error('Failed to load university list.');
                }
                const data: UniversityOption[] = await response.json();
                // Manually ensure 'Other' and 'None' are present if fetched from DB
                // (Assuming they have specific IDs or names in your DB query)
                setUniversityOptions(data);
            } catch (error) {
                console.error(error);
                setFetchError(error instanceof Error ? error.message : 'Could not load universities.');
                toast.error("Failed to load university list. Please try refreshing.");
            } finally {
                setIsFetchingUniversities(false);
            }
        };
        fetchUniversities();
    }, []);
    // --- End Fetch Universities ---

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const selectedOption = universityOptions.find(opt => opt.id === universityValue);

        if (!username || !universityValue) {
            toast.error("Please fill out all fields.");
            return;
        }
        // If 'Other' is selected, ensure the text input isn't empty
        if (selectedOption?.name === 'Other' && !otherUniversityName.trim()) {
            toast.error("Please enter your university name.");
            return;
        }

        setIsLoading(true);

        const payload = {
            username,
            university_id: (selectedOption && selectedOption.name !== 'Other' && selectedOption.name !== 'None') ? selectedOption.id : null, // Send ID or null
            // Use 'Other' placeholder if needed by API, otherwise just send pending name
            university: selectedOption?.name === 'Other' ? 'Other' : (selectedOption?.name !== 'None' ? selectedOption?.name : null), // Send 'Other', name, or null
            otherUniversityName: selectedOption?.name === 'Other' ? otherUniversityName.trim() : null, // Send custom name only if 'Other'
        };

        const response = await fetch('/api/complete-profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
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

    // Find the label for the currently selected value
    const selectedUniversityLabel = universityOptions.find(uni => uni.id === universityValue)?.name;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-full max-w-md"
        >
            <Card className="w-full shadow-xl bg-white/90 dark:bg-gray-900">
                <CardHeader>
                    {/* ... Header ... */}
                    <CardTitle className="text-2xl">Welcome to Codita!</CardTitle>
                    <CardDescription>Just one more step to get started. Let&apos;s create your profile.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Username Input */}
                        <div className="space-y-2">
                             {/* ... Username ... */}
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

                        {/* --- University Combobox (Updated) --- */}
                        <div className="space-y-2">
                            <Label htmlFor="university">University / College</Label>
                            {isFetchingUniversities ? (
                                <div className="flex items-center justify-center h-9 text-sm text-muted-foreground">
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading universities...
                                </div>
                            ) : fetchError ? (
                                <div className="flex items-center text-sm text-destructive">
                                     <AlertCircle className="mr-2 h-4 w-4"/> {fetchError}
                                </div>
                            ): (
                                <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={comboboxOpen}
                                            className="w-full justify-between"
                                            disabled={isFetchingUniversities || !!fetchError}
                                        >
                                            {selectedUniversityLabel || "Select your university..."}
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                        <Command>
                                            <CommandInput placeholder="Search university..." />
                                            <CommandList>
                                                <CommandEmpty>No university found.</CommandEmpty>
                                                <CommandGroup>
                                                    {universityOptions.map((uni) => (
                                                        <CommandItem
                                                            key={uni.id} // Use ID as key
                                                            value={uni.name} // Search by name
                                                            onSelect={(currentName) => {
                                                                const selectedOption = universityOptions.find(option => option.name.toLowerCase() === currentName.toLowerCase());
                                                                setUniversityValue(selectedOption ? selectedOption.id : ""); // Set ID
                                                                setComboboxOpen(false);
                                                                if (selectedOption?.name !== 'Other') {
                                                                    setOtherUniversityName('');
                                                                }
                                                            }}
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4",
                                                                    universityValue === uni.id ? "opacity-100" : "opacity-0" // Compare IDs
                                                                )}
                                                            />
                                                            {uni.name}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            )}
                        </div>

                        {/* --- Conditional Text Input for "Other" --- */}
                        {selectedUniversityLabel === 'Other' && (
                           // ... (motion.div for "Other" input remains the same) ...
                            <motion.div
                                initial={{ height: 0, opacity: 0, marginTop: 0 }}
                                animate={{ height: 'auto', opacity: 1, marginTop: '1.5rem' }}
                                exit={{ height: 0, opacity: 0, marginTop: 0 }}
                                className="space-y-2 overflow-hidden"
                            >
                                <Label htmlFor="otherUniversityName">Please specify your university</Label>
                                <Input
                                    id="otherUniversityName"
                                    placeholder="Enter university name"
                                    value={otherUniversityName}
                                    onChange={(e) => setOtherUniversityName(e.target.value)}
                                    required
                                />
                            </motion.div>
                        )}

                        <Button type="submit" className="w-full" disabled={isLoading || isFetchingUniversities || !!fetchError}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Continue
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </motion.div>
    );
}