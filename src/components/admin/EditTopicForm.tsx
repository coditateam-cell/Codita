// src/components/admin/EditTopicForm.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import { toast } from 'sonner';
import { ArrowLeft, Eye, PlusCircle, Save, Trash2, Loader2, Table, Upload, Image as ImageIcon, ClipboardCheck } from 'lucide-react';
import CodeEditor from '@/components/learn/CodeEditor';
import RichTextEditor from './RichTextEditor';
import Image from 'next/image';

// ... (Your MarkdownImporter component)
function MarkdownImporter({ topicId, learningStyle, onImport, startingOrder }: { topicId: string; learningStyle: string; onImport: (newBlocks: ContentBlock[]) => void; startingOrder: number; }) {
  const [markdown, setMarkdown] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleImport = async () => {
    if (!markdown.trim()) {
        toast.error("Please paste some Markdown content to import.");
        return;
    }
    setIsImporting(true);
    try {
        const response = await fetch('/api/admin/import-markdown', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topicId, markdown, learningStyle, startingOrder }),
        });
        const newBlocks = await response.json();
        if (!response.ok) throw new Error(newBlocks.error || "Failed to import.");
        
        toast.success(`Successfully imported ${newBlocks.length} new content blocks!`);
        onImport(newBlocks);
        setMarkdown('');
        setIsOpen(false);
    } catch (error: unknown) {
      toast.error(`Import failed: ${(error as Error).message}`);
    } finally {
        setIsImporting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Import from Markdown
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Import Content from Markdown</DialogTitle>
          <DialogDescription>
            Paste your entire topic content here. We&apos;ll automatically convert paragraphs, code blocks, and tables into content blocks.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          placeholder="Paste your Markdown here..."
          className="min-h-[400px] font-mono text-sm"
          value={markdown}
          onChange={(e) => setMarkdown(e.target.value)}
        />
        <DialogFooter>
          <Button onClick={handleImport} disabled={isImporting}>
            {isImporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Import Content
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


// --- Main EditTopicForm Component ---

// 1. UPDATE TYPES
type Topic = { 
  id: string; 
  title: string; 
  category: string;
  order_number: number; 
  has_assignment: boolean; 
  has_test: boolean; 
  auto_complete?: boolean;
  language_id?: string | null;
  // skill_module_id is removed
  difficulty_level?: string | null;
};
type ContentBlock = { id: string; block_type: 'text' | 'code' | 'table' | 'image' | 'task'; block_data: Record<string, unknown>; order_number: number; learning_style: string; };
type Language = { id: string; name: string }; // <-- Add this type

interface EditTopicFormProps {
  topic: Topic;
  initialContentBlocks: ContentBlock[];
  languages: Language[]; // <-- 2. ADD languages PROP
  // skillModules is removed
}

const learningStyles = [
  { id: 'step-by-step', title: 'Step-by-Step' },
  { id: 'in-depth', title: 'In-Depth' },
  { id: 'concise', title: 'Concise' },
  { id: 'hands-on', title: 'Hands-On' },
];

export default function EditTopicForm({ 
  topic, 
  initialContentBlocks, 
  languages // <-- 3. ACCEPT languages PROP
}: EditTopicFormProps) {
  const router = useRouter();
  const [topicDetails, setTopicDetails] = useState(topic);
  const [contentBlocks, setContentBlocks] = useState(initialContentBlocks);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('step-by-step');
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ContentBlock | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [currentBlockData, setCurrentBlockData] = useState<Record<string, unknown>>({});

  useEffect(() => {
    setContentBlocks(initialContentBlocks);
  }, [initialContentBlocks]);

  const handleTopicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setTopicDetails(prev => ({ ...prev, [id]: id === 'order_number' ? parseInt(value) || 0 : value }));
  };

  const handleSaveTopic = async () => {
    setIsSaving(true);
    try {
      // We only send fields that are in the 'topics' table
      const { id, title, category, order_number, has_assignment, has_test, auto_complete, language_id, difficulty_level } = topicDetails;
      const dataToSave = {
        title,
        category, // This field seems to be in your form, but not in the DB schema
        order_number,
        has_assignment,
        has_test,
        auto_complete,
        language_id: language_id || null,
        difficulty_level: difficulty_level || 'easy',
      };

      const apiEndpoint = topic.id === 'new' 
        ? '/api/admin/topics' // Your 'new' page should probably call a different route or this one with POST
        : `/api/admin/topics/${topic.id}`;
      
      const method = topic.id === 'new' ? 'POST' : 'POST'; // Your API uses POST for update

      await fetch(apiEndpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave), // Send the cleaned data
      });
      toast.success("Topic details saved!");
      router.refresh(); // Refresh server components
      if (topic.id === 'new') {
        router.push('/admin/topics'); // Redirect after creation
      }
    } catch {
      toast.error("Error saving topic details.");
    } finally {
      setIsSaving(false);
    }
  };

  // ... (Your handleAddBlock, handleImageUpload, openEditDialog, handleUpdateBlock, handleDeleteBlock functions)
  const handleAddBlock = async (type: ContentBlock['block_type'], data?: Record<string, unknown>) => {
    const blocksForCurrentStyle = contentBlocks.filter(b => b.learning_style === activeTab);
    const newOrderNumber = blocksForCurrentStyle.length > 0 ? Math.max(...blocksForCurrentStyle.map(b => b.order_number)) + 1 : 1;
    
    let defaultData;
    if (type === 'text') defaultData = { content: '<p>New text block...</p>' };
    else if (type === 'code') defaultData = { language: 'python', code: '# New code block...' };
    else if (type === 'table') defaultData = { headers: ["Header 1", "Header 2"], rows: [["Data A1", "Data A2"], ["Data B1", "Data B2"]] };
    else if (type === 'image') defaultData = { size: 'medium', alignment: 'center', ...data };
    else if (type === 'task') defaultData = { question_text: '### New Task Title\n\nDescribe the task here...', code_stub: '# Write your solution here' };

    try {
        const response = await fetch('/api/admin/content-blocks', {
            method: 'POST',
            body: JSON.stringify({ topic_id: topic.id, block_type: type, block_data: defaultData, order_number: newOrderNumber, learning_style: activeTab }),
            headers: { 'Content-Type': 'application/json' },
        });
        const newBlock = await response.json();
        if (!response.ok) throw new Error(newBlock.error || 'Failed to add block');
        setContentBlocks(prev => [...prev, newBlock]);
        toast.success(`New ${type} block added!`);
    } catch (error: unknown) {
        toast.error(`Error adding block: ${(error as Error).message}`);
    }
  };
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch('/api/admin/upload', { method: 'POST', body: formData });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Upload failed");
        await handleAddBlock('image', { src: result.publicUrl, alt: file.name });
    } catch (error: unknown) {
        toast.error(`Image upload failed: ${(error as Error).message}`);
    } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };
  const openEditDialog = (block: ContentBlock) => {
    setEditingBlock(block);
    setCurrentBlockData(block.block_data);
    setIsEditDialogOpen(true);
  };
  const handleUpdateBlock = async () => {
    if (!editingBlock) return;
    setIsSaving(true);
    
    try {
        const response = await fetch(`/api/admin/content-blocks/${editingBlock.id}`, {
            method: 'PUT',
            body: JSON.stringify({ block_data: currentBlockData }),
            headers: { 'Content-Type': 'application/json' }
        });
        if (!response.ok) throw new Error("Failed to update block.");
        const updatedBlock = await response.json();
        setContentBlocks(prev => prev.map(b => b.id === updatedBlock.id ? updatedBlock : b));
        toast.success("Block updated!");
        setIsEditDialogOpen(false);
    } catch {
        toast.error("Error updating block.");
    } finally {
        setIsSaving(false);
    }
  };
  const handleDeleteBlock = async () => {
    if (!editingBlock) return;
    setIsSaving(true);
    try {
        const response = await fetch(`/api/admin/content-blocks/${editingBlock.id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error("Failed to delete block.");
        setContentBlocks(prev => prev.filter(b => b.id !== editingBlock.id));
        toast.success("Block deleted!");
        setIsEditDialogOpen(false);
    } catch {
        toast.error("Error deleting block.");
    } finally {
        setIsSaving(false);
    }
  };


  // 4. FIND THE LANGUAGE NAME
  const currentLanguageName = languages.find(lang => lang.id === topicDetails.language_id)?.name || "python";
  
  const blocksForPreview = contentBlocks.filter(b => b.learning_style === activeTab);

  return (
    <div className="space-y-8">
      {/* ... (Your "Back to Dashboard" link) ... */}
      <Link href="/admin/topics" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Topics
      </Link>
      
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold">{topic.id === 'new' ? 'Create New Topic' : 'Edit Topic'}</h1>
          <p className="text-gray-500">Manage topic details and build your content with blocks.</p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline"><Eye className="mr-2 h-4 w-4" />Preview</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>{topicDetails.title} (Preview: {learningStyles.find(ls => ls.id === activeTab)?.title})</DialogTitle>
              </DialogHeader>
              <div className="prose dark:prose-invert max-w-none max-h-[70vh] overflow-y-auto p-4">
                {blocksForPreview.sort((a,b) => a.order_number - b.order_number).map((block) => (
                  <ContentBlockRenderer 
                    key={block.id} 
                    block={block} 
                    languageName={currentLanguageName} // <-- 5. PASS PROP HERE
                  />
                ))}
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={handleSaveTopic} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader><CardTitle>Topic Details</CardTitle></CardHeader>
            {/* 6. USE THE NEW 3-COLUMN LAYOUT */}
            <CardContent className="grid md:grid-cols-3 gap-6">
              {/* --- COLUMN 1 --- */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" value={topicDetails.title} onChange={handleTopicChange} />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" value={topicDetails.category} onChange={handleTopicChange} />
                </div>
              </div>

              {/* --- COLUMN 2 --- */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="language_id">Language</Label>
                  <Select
                    value={topicDetails.language_id || ""}
                    onValueChange={(value) =>
                      setTopicDetails((prev) => ({ ...prev, language_id: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a language..." />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {/* SKILL MODULE DROPDOWN IS REMOVED */}
                <div>
                  <Label htmlFor="difficulty_level">Difficulty</Label>
                  <Select
                    value={topicDetails.difficulty_level || "easy"}
                    onValueChange={(value) =>
                      setTopicDetails((prev) => ({ ...prev, difficulty_level: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a difficulty..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* --- COLUMN 3 --- */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="order_number">Order Number</Label>
                  <Input id="order_number" type="number" value={topicDetails.order_number} onChange={handleTopicChange} />
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* --- Content Blocks Card --- */}
          <Card>
            <CardHeader>
              <CardTitle>Content Blocks</CardTitle>
              <CardDescription>Click a block to edit, or import content from Markdown.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  {learningStyles.map(ls => (<TabsTrigger key={ls.id} value={ls.id}>{ls.title}</TabsTrigger>))}
                </TabsList>
                {learningStyles.map(ls => (
                  <TabsContent key={ls.id} value={ls.id} className="mt-4">
                    <div className="space-y-4">
                      {contentBlocks.filter(b => b.learning_style === ls.id).sort((a,b) => a.order_number - b.order_number).map((block, index) => (
                        <div key={block.id} onClick={() => openEditDialog(block)} className="p-4 border rounded-md bg-background hover:bg-muted/50 cursor-pointer transition-colors">
                          <p className="font-mono text-xs text-muted-foreground">BLOCK {index + 1}: {block.block_type.toUpperCase()}</p>
                          <div className="mt-2 p-2 border-l-4 pointer-events-none">
                            {/* ... (Your block previews) ... */}
                            {block.block_type === 'text' && typeof block.block_data.content === 'string' && (
                              <div className="text-sm line-clamp-2" dangerouslySetInnerHTML={{ __html: block.block_data.content }} />
                            )}
                            {block.block_type === 'code' && typeof block.block_data.code === 'string' && (
                              <pre className="text-sm bg-muted p-2 rounded-md truncate"><code>{block.block_data.code}</code></pre>
                            )}
                            {block.block_type === 'table' && (
                              <p className="text-sm text-muted-foreground italic">
                                Table with {Array.isArray(block.block_data?.headers) ? block.block_data.headers.length : 0} columns and {Array.isArray(block.block_data?.rows) ? block.block_data.rows.length : 0} rows.
                              </p>
                            )}
                            {block.block_type === 'image' && typeof block.block_data.src === 'string' && (
                              <Image
                                src={block.block_data.src}
                                alt={typeof block.block_data.alt === 'string' ? block.block_data.alt : 'Uploaded image'}
                                width={64}
                                height={64}
                                className="max-h-16 w-auto rounded-md"
                                style={{ objectFit: 'contain' }}
                              />
                            )}
                            {block.block_type === 'task' && typeof block.block_data.question_text === 'string' && (
                              <p className="text-sm font-semibold line-clamp-2">{block.block_data.question_text.split('\n')[0].replace(/#/g, '').trim()}</p>
                            )}
                          </div>
                        </div>
                      ))}
                      {contentBlocks.filter(b => b.learning_style === ls.id).length === 0 && (<p className="text-sm text-center text-muted-foreground py-8">No content blocks for this learning style yet.</p>)}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
              {/* --- Add Block Buttons --- */}
              <div className="mt-6 flex flex-wrap gap-4 border-t pt-6">
                <Button variant="secondary" onClick={() => handleAddBlock('text')}><PlusCircle className="mr-2 h-4 w-4" />Add Text</Button>
                <Button variant="secondary" onClick={() => handleAddBlock('code')}><PlusCircle className="mr-2 h-4 w-4" />Add Code</Button>
                <Button variant="secondary" onClick={() => handleAddBlock('task')}><ClipboardCheck className="mr-2 h-4 w-4" />Add Task</Button>
                <Button variant="secondary" onClick={() => handleAddBlock('table')}><Table className="mr-2 h-4 w-4" />Add Table</Button>
                <Button variant="secondary" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                  {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ImageIcon className="mr-2 h-4 w-4" />}
                  Add Image
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                <div className="flex-grow"></div>
                <MarkdownImporter
                  topicId={topic.id}
                  learningStyle={activeTab}
                  onImport={(newBlocks) => setContentBlocks(prev => [...prev, ...newBlocks])}
                  startingOrder={contentBlocks.filter(b => b.learning_style === activeTab).length}
                />
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* --- Topic Settings Card --- */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Topic Settings</CardTitle>
              <CardDescription>Configure assessments for this topic.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="auto_complete"
                  checked={!!topicDetails.auto_complete}
                  onCheckedChange={(checked) => setTopicDetails(prev => ({ ...prev, auto_complete: !!checked }))}
                />
                <Label htmlFor="auto_complete" className="cursor-pointer">
                  Auto-complete this topic (Skip test)
                </Label>
              </div> 
              <div className="flex items-center space-x-3">
                <Checkbox id="has_assignment" checked={topicDetails.has_assignment} onCheckedChange={(checked) => setTopicDetails(prev => ({ ...prev, has_assignment: !!checked }))} />
                <Label htmlFor="has_assignment" className="cursor-pointer">Enable Assignment</Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox id="has_test" checked={topicDetails.has_test} onCheckedChange={(checked) => setTopicDetails(prev => ({ ...prev, has_test: !!checked }))} />
                <Label htmlFor="has_test" className="cursor-pointer">Enable Mastery Tests</Label>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* --- Edit Block Dialog --- */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader><DialogTitle>Edit Content Block</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-4">
            {editingBlock?.block_type === 'text' && <RichTextEditor content={String(currentBlockData.content ?? '')} onChange={(val: string) => setCurrentBlockData({ content: val })} />}
            {editingBlock?.block_type === 'code' && <CodeEditor initialCode={String(currentBlockData.code ?? '')} onChange={(val: string | undefined) => setCurrentBlockData({ ...currentBlockData, code: val || '' })} />}
            {editingBlock?.block_type === 'table' && <div><Label>Table Data (JSON)</Label><Textarea value={JSON.stringify(currentBlockData, null, 2)} onChange={(e) => { try { setCurrentBlockData(JSON.parse(e.target.value) as Record<string, unknown>) } catch { /* Handle parse error */ } }} className="min-h-[300px] font-mono"/></div>}
            {/* ... (Your 'image' block editor) ... */}
            {editingBlock?.block_type === 'image' && (
              <div className="space-y-4">
                {typeof currentBlockData.src === 'string' && (
                  <Image
                    src={currentBlockData.src}
                    alt="preview"
                    width={160}
                    height={160}
                    className="max-h-40 w-auto rounded-md border"
                    style={{ objectFit: 'contain' }}
                  />
                )}
                <div>
                  <Label htmlFor="imgAlt">Alt Text (for accessibility)</Label>
                  <Input id="imgAlt" value={String(currentBlockData.alt ?? '')} onChange={(e) => setCurrentBlockData({...currentBlockData, alt: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Size</Label>
                    <Select value={String(currentBlockData.size ?? 'medium')} onValueChange={(val) => setCurrentBlockData({...currentBlockData, size: val})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="full">Full Width</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Alignment</Label>
                    <Select value={String(currentBlockData.alignment ?? 'center')} onValueChange={(val) => setCurrentBlockData({...currentBlockData, alignment: val})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
            {/* ... (Your 'task' block editor) ... */}
            {editingBlock?.block_type === 'task' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="taskQuestion">Task Description (supports Markdown)</Label>
                  <Textarea id="taskQuestion" value={String(currentBlockData.question_text ?? '')} onChange={(e) => setCurrentBlockData({...currentBlockData, question_text: e.target.value})} className="min-h-[150px] font-mono" />
                </div>
                <div>
                  <Label htmlFor="taskStub">Code Stub (Starter Code)</Label>
                  <CodeEditor initialCode={String(currentBlockData.code_stub ?? '')} onChange={(val) => setCurrentBlockData({ ...currentBlockData, code_stub: val || '' })} />
                </div>
                <div>
                  <Label htmlFor="taskSolution">Solution Code</Label>
                  <CodeEditor initialCode={String(currentBlockData.solution_code ?? '')} onChange={(val) => setCurrentBlockData({ ...currentBlockData, solution_code: val || '' })} />
                </div>
                <div className="p-4 border rounded-md bg-muted/50 space-y-2">
                  <h4 className="font-semibold">Test Case</h4>
                  <p className="text-xs text-muted-foreground">Define the input for the code and the exact output you expect for it to be considered correct.</p>
                  <div>
                    <Label htmlFor="taskInput">Input (stdin)</Label>
                    <Textarea id="taskInput" placeholder="If your code needs input, provide it here." value={String(currentBlockData.test_input ?? '')} onChange={(e) => setCurrentBlockData({...currentBlockData, test_input: e.target.value})} className="font-mono" />
                  </div>
                  <div>
                    <Label htmlFor="taskOutput">Expected Output</Label>
                    <Textarea id="taskOutput" placeholder="The exact string the user's code should print." value={String(currentBlockData.expected_output ?? '')} onChange={(e) => setCurrentBlockData({...currentBlockData, expected_output: e.target.value})} className="font-mono" />
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="justify-between">
            <Button variant="destructive" onClick={handleDeleteBlock} disabled={isSaving}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4" />}</Button>
            <div>
              <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateBlock} disabled={isSaving}>{isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save Changes</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}