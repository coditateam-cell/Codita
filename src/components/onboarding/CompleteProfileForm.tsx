// src/components/onboarding/CompleteProfileForm.tsx (Enhanced with Landing Page Aesthetic)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Check, ChevronsUpDown, AlertCircle, User, GraduationCap, Sparkles, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from '@/lib/utils';
import Particles from '@/components/Particles';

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
        <div className="min-h-screen w-full bg-black text-white overflow-hidden relative flex items-center justify-center">
            {/* Animated background grid */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10" />
                <motion.div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
                        `,
                        backgroundSize: '50px 50px',
                    }}
                    animate={{
                        backgroundPosition: ['0px 0px', '50px 50px'],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            </div>

            {/* Particle background */}
            <div className="absolute inset-0 z-0">
                <Particles
                    particleColors={['#0061FF', '#7F00FF']}
                    particleCount={80}
                    particleSpread={10}
                    speed={0.05}
                    particleBaseSize={200}
                    moveParticlesOnHover={true}
                    alphaParticles={false}
                    disableRotation={false}
                />
            </div>

            {/* Floating code elements */}
            <div className="absolute inset-0 pointer-events-none">
                {['def setup_profile():', 'import success', 'class Student:', 'return journey'].map((code, i) => (
                    <motion.div
                        key={code}
                        className="absolute text-blue-400/20 font-mono text-sm"
                        initial={{ opacity: 0 }}
                        animate={{
                            opacity: [0, 0.3, 0],
                            x: [Math.random() * 800, Math.random() * 800],
                            y: [Math.random() * 600, Math.random() * 600],
                        }}
                        transition={{
                            duration: 15 + i * 2,
                            repeat: Infinity,
                            delay: i * 3,
                        }}
                    >
                        {code}
                    </motion.div>
                ))}
            </div>

            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="w-full max-w-lg relative z-10 px-6"
            >
                {/* Header Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-center mb-8"
                >
                    <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="inline-block mb-4"
                    >
                        <Sparkles className="h-12 w-12 text-blue-400" />
                    </motion.div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                        Welcome to Codita!
                    </h1>
                    <p className="text-slate-300 text-lg">
                        Let&apos;s create your personalized coding journey
                    </p>
                </motion.div>

                {/* Glassmorphism Form Container */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl"
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Username Input */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.6 }}
                            className="space-y-3"
                        >
                            <Label htmlFor="username" className="text-slate-200 flex items-center gap-2 text-sm font-medium">
                                <User className="h-4 w-4 text-blue-400" />
                                Username
                            </Label>
                            <Input
                                id="username"
                                placeholder="e.g., code_master_007"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                minLength={3}
                                className="bg-slate-800/50 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-blue-400 focus:ring-blue-400/20 transition-all duration-200"
                            />
                            <p className="text-xs text-slate-400">This will be your unique public name on Codita.</p>
                        </motion.div>

                        {/* University Selection */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.7 }}
                            className="space-y-3"
                        >
                            <Label htmlFor="university" className="text-slate-200 flex items-center gap-2 text-sm font-medium">
                                <GraduationCap className="h-4 w-4 text-purple-400" />
                                University / College
                            </Label>
                            
                            {isFetchingUniversities ? (
                                <div className="flex items-center justify-center h-12 text-sm text-slate-400 bg-slate-800/50 rounded-lg border border-slate-600/50">
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-blue-400" /> 
                                    Loading universities...
                                </div>
                            ) : fetchError ? (
                                <div className="flex items-center text-sm text-red-400 bg-red-900/20 p-3 rounded-lg border border-red-500/30">
                                    <AlertCircle className="mr-2 h-4 w-4" /> 
                                    {fetchError}
                                </div>
                            ) : (
                                <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-expanded={comboboxOpen}
                                            className="w-full justify-between bg-slate-800/50 border-slate-600/50 text-white hover:bg-slate-700/50 hover:border-blue-400/50 transition-all duration-200"
                                            disabled={isFetchingUniversities || !!fetchError}
                                        >
                                            <span className={selectedUniversityLabel ? "text-white" : "text-slate-400"}>
                                                {selectedUniversityLabel || "Select your university..."}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0 bg-slate-800 border-slate-600">
                                        <Command className="bg-slate-800">
                                            <CommandInput 
                                                placeholder="Search university..." 
                                                className="text-white placeholder:text-slate-400"
                                            />
                                            <CommandList>
                                                <CommandEmpty className="text-slate-400">No university found.</CommandEmpty>
                                                <CommandGroup>
                                                    {universityOptions.map((uni) => (
                                                        <CommandItem
                                                            key={uni.id}
                                                            value={uni.name}
                                                            onSelect={(currentName) => {
                                                                const selectedOption = universityOptions.find(option => option.name.toLowerCase() === currentName.toLowerCase());
                                                                setUniversityValue(selectedOption ? selectedOption.id : "");
                                                                setComboboxOpen(false);
                                                                if (selectedOption?.name !== 'Other') {
                                                                    setOtherUniversityName('');
                                                                }
                                                            }}
                                                            className="text-white hover:bg-slate-700 cursor-pointer"
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4 text-blue-400",
                                                                    universityValue === uni.id ? "opacity-100" : "opacity-0"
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
                        </motion.div>

                        {/* Conditional "Other" University Input */}
                        <AnimatePresence>
                            {selectedUniversityLabel === 'Other' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="space-y-3 overflow-hidden"
                                >
                                    <Label htmlFor="otherUniversityName" className="text-slate-200 text-sm font-medium">
                                        Please specify your university
                                    </Label>
                                    <Input
                                        id="otherUniversityName"
                                        placeholder="Enter university name"
                                        value={otherUniversityName}
                                        onChange={(e) => setOtherUniversityName(e.target.value)}
                                        required
                                        className="bg-slate-800/50 border-slate-600/50 text-white placeholder:text-slate-400 focus:border-purple-400 focus:ring-purple-400/20 transition-all duration-200"
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit Button */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.8 }}
                        >
                            <motion.div
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Button 
                                    type="submit" 
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-2xl shadow-blue-500/25 py-3 text-lg font-semibold relative overflow-hidden group transition-all duration-200"
                                    disabled={isLoading || isFetchingUniversities || !!fetchError}
                                >
                                    <motion.div
                                        className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                                    />
                                    <div className="flex items-center justify-center relative z-10">
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Creating Profile...
                                            </>
                                        ) : (
                                            <>
                                                Continue Your Journey
                                                <motion.div
                                                    animate={{ x: [0, 5, 0] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                >
                                                    <ArrowRight className="ml-2 h-5 w-5" />
                                                </motion.div>
                                            </>
                                        )}
                                    </div>
                                </Button>
                            </motion.div>
                        </motion.div>
                    </form>

                    {/* Trust indicators */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 1.0 }}
                        className="mt-6 pt-6 border-t border-slate-700/50"
                    >
                        <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                <span>Secure</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                <span>Personalized</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                                <span>Free Forever</span>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </motion.div>
        </div>
    );
}