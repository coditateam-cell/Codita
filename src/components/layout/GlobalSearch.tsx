// src/components/layout/GlobalSearch.tsx (Updated with Popover)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Search, Book, HelpCircle, LayoutDashboard } from 'lucide-react';

type SearchResult = {
  id: string;
  title: string;
  type: 'topic' | 'question' | 'page';
  context: string;
  href: string;
};

// FIX: Define type for items from the API
type ApiSearchResultItem = {
  id: string;
  title: string;
  type: 'topic' | 'question'; // Assuming API only returns these types
  context: string;
  // Add other properties returned by the API if necessary
};
// Static pages remain the same
const staticPages: SearchResult[] = [
    { id: 'dashboard', type: 'page', title: 'Dashboard', context: 'Go to your main dashboard', href: '/' },
    { id: 'learn', type: 'page', title: 'Learn', context: 'Browse all topics', href: '/learn' },
    { id: 'practice', type: 'page', title: 'Practice', context: 'Hone your skills', href: '/practice' },
    { id: 'saved', type: 'page', title: 'Saved Items', context: 'Review saved topics and questions', href: '/saved' },
    { id: 'leaderboard', type: 'page', title: 'Leaderboard', context: 'See your ranking', href: '/leaderboard' },
    { id: 'daily-goal', type: 'page', title: 'Daily Goal', context: 'Track your daily progress', href: '/daily-goal' },
    { id: 'progress', type: 'page', title: 'Progress Overview', context: 'View your stats', href: '/progress' },
    { id: 'roadmap', type: 'page', title: 'Roadmap', context: 'View your learning path', href: '/roadmap' },
    { id: 'analytics', type: 'page', title: 'Analytics', context: 'Analyze your performance', href: '/analytics' },
];

const getIcon = (type: SearchResult['type']) => {
    switch (type) {
        case 'topic': return <Book className="h-4 w-4" />;
        case 'question': return <HelpCircle className="h-4 w-4" />;
        default: return <LayoutDashboard className="h-4 w-4" />;
    }
}

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const router = useRouter();

  // Keyboard shortcut effect remains the same
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // API fetching logic remains the same
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    const fetchResults = async () => {
      try {
        const response = await fetch(`/api/search?query=${query}`);
        const dbResults = await response.json();
        const formattedResults: SearchResult[] = dbResults.map((item: ApiSearchResultItem) => ({
            ...item,
            href: item.type === 'topic' ? `/learn/${item.id}` : `/practice?q=${item.id}`
        }));
        const filteredStatic = staticPages.filter(page => page.title.toLowerCase().includes(query.toLowerCase()));
        setResults([...filteredStatic, ...formattedResults]);
      } catch (error) { console.error("Search failed:", error); }
    };
    const debounce = setTimeout(() => { fetchResults(); }, 300);
    return () => clearTimeout(debounce);
  }, [query]);
  
  const runCommand = (command: () => unknown) => {
    setOpen(false);
    command();
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="text-sm text-muted-foreground w-full justify-between h-9 px-3"
          onClick={() => setOpen(true)}
        >
          <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search...
          </div>
          
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
            <CommandInput 
                placeholder="Search for topics, questions, or pages..." 
                value={query}
                onValueChange={setQuery}
            />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Suggestions">
                {results.map((result) => (
                  <CommandItem
                    key={`${result.type}-${result.id}`}
                    value={result.title}
                    onSelect={() => runCommand(() => router.push(result.href))}
                  >
                    {getIcon(result.type)}
                    <div className='ml-2'>
                        <p>{result.title}</p>
                        <p className='text-xs text-muted-foreground'>{result.context}</p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}