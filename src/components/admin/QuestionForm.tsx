// src/components/admin/QuestionForm.tsx (Full and Uncollapsed Code)
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ContentBlockRenderer from '@/components/learn/ContentBlockRenderer';
import { toast } from 'sonner';
import { ArrowLeft, Eye, PlusCircle, Save, Trash2, Loader2, Table } from 'lucide-react';
import CodeEditor from '@/components/learn/CodeEditor';
import RichTextEditor from './RichTextEditor';

type Topic = { id: string; title: string; category: string; order_number: number; };
type ContentBlock = { id: string; block_type: 'text' | 'code' | 'table'; block_data: any; order_number: number; learning_style: string; };

interface EditTopicFormProps {
  topic: Topic;
  initialContentBlocks: ContentBlock[];
}

const learningStyles = [
  { id: 'step-by-step', title: 'Step-by-Step' },
  { id: 'quite-detailed', title: 'Quite Detailed' },
  { id: 'visual', title: 'Visual' },
  { id: 'in-depth', title: 'In-Depth' },
  { id: 'concise', title: 'Concise' },
  { id: 'hands-on', title: 'Hands-On' },
];

export default function EditTopicForm({ topic, initialContentBlocks }: EditTopicFormProps) {
    const router = useRouter();
    const [topicDetails, setTopicDetails] = useState(topic);
    const [contentBlocks, setContentBlocks] = useState(initialContentBlocks);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('step-by-step');
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingBlock, setEditingBlock] = useState<ContentBlock | null>(null);
    const [currentBlockContent, setCurrentBlockContent] = useState('');

    useEffect(() => {
        setContentBlocks(initialContentBlocks);
    }, [initialContentBlocks]);

    const handleTopicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setTopicDetails(prev => ({ ...prev, [id]: id === 'order_number' ? parseInt(value) || 0 : value }));
    };

    const handleSaveTopic = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(`/api/admin/topics/${topic.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(topicDetails),
            });
            if (!response.ok) throw new Error("Failed to save topic details.");
            toast.success("Topic details saved!");
            router.refresh();
        } catch (error) {
            toast.error("Error saving topic details.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddBlock = async (type: 'text' | 'code' | 'table') => {
        const blocksForCurrentStyle = contentBlocks.filter(b => b.learning_style === activeTab);
        const newOrderNumber = blocksForCurrentStyle.length > 0 ? Math.max(...blocksForCurrentStyle.map(b => b.order_number)) + 1 : 1;
        
        let defaultData;
        if (type === 'text') {
            defaultData = { content: '<p>New text block...</p>' };
        } else if (type === 'code') {
            defaultData = { language: 'python', code: '# New code block...' };
        } else {
            defaultData = { headers: ["Header 1", "Header 2"], rows: [["Data A1", "Data A2"], ["Data B1", "Data B2"]] };
        }

        try {
            const response = await fetch('/api/admin/content-blocks', {
                method: 'POST',
                body: JSON.stringify({
                    topic_id: topic.id,
                    block_type: type,
                    block_data: defaultData,
                    order_number: newOrderNumber,
                    learning_style: activeTab,
                }),
                headers: { 'Content-Type': 'application/json' },
            });
             const responseBody = await response.json();
            if (!response.ok) {
                throw new Error(responseBody.error || 'An unknown error occurred on the server.');
            }
            setContentBlocks(prev => [...prev, responseBody]);
            toast.success(`New ${type} block added!`);
        } catch (error: any) {
            toast.error(`Error adding block: ${error.message}`);
        }
    };
    
    const openEditDialog = (block: ContentBlock) => {
        setEditingBlock(block);
        let content;
        if (block.block_type === 'text') {
            content = block.block_data.content;
        } else if (block.block_type === 'code') {
            content = block.block_data.code;
        } else {
            content = JSON.stringify(block.block_data, null, 2);
        }
        setCurrentBlockContent(content);
        setIsEditDialogOpen(true);
    };

    const handleUpdateBlock = async () => {
        if (!editingBlock) return;
        setIsSaving(true);
        let updatedBlockData;
        try {
            if (editingBlock.block_type === 'text') {
                updatedBlockData = { content: currentBlockContent };
            } else if (editingBlock.block_type === 'code') {
                updatedBlockData = { ...editingBlock.block_data, code: currentBlockContent };
            } else {
                updatedBlockData = JSON.parse(currentBlockContent);
            }
        } catch (e) {
            toast.error("Invalid Table JSON. Please check the format.");
            setIsSaving(false);
            return;
        }
        
        try {
            const response = await fetch(`/api/admin/content-blocks/${editingBlock.id}`, {
                method: 'PUT',
                body: JSON.stringify({ block_data: updatedBlockData }),
                headers: { 'Content-Type': 'application/json' }
            });
            if (!response.ok) throw new Error("Failed to update block.");
            const updatedBlock = await response.json();
            setContentBlocks(prev => prev.map(b => b.id === updatedBlock.id ? updatedBlock : b));
            toast.success("Block updated!");
            setIsEditDialogOpen(false);
        } catch (error) {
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
        } catch (error) {
            toast.error("Error deleting block.");
        } finally {
            setIsSaving(false);
        }
    };

    const blocksForPreview = contentBlocks.filter(b => b.learning_style === activeTab);

    return (
        <div>
            <Link href="/admin" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Dashboard
            </Link>
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Edit Topic</h1>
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
                                {blocksForPreview.sort((a,b) => a.order_number - b.order_number).map((block) => (<ContentBlockRenderer key={block.id} block={block} />))}
                            </div>
                        </DialogContent>
                    </Dialog>
                    <Button onClick={handleSaveTopic} disabled={isSaving}>
                        <Save className="mr-2 h-4 w-4" />
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </div>
            
            <Card className="mb-8">
                <CardHeader><CardTitle>Topic Details</CardTitle></CardHeader>
                <CardContent className="grid md:grid-cols-3 gap-4">
                    <div>
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={topicDetails.title} onChange={handleTopicChange} />
                    </div>
                    <div>
                        <Label htmlFor="category">Category</Label>
                        <Input id="category" value={topicDetails.category} onChange={handleTopicChange} />
                    </div>
                    <div>
                        <Label htmlFor="order_number">Order Number</Label>
                        <Input id="order_number" type="number" value={topicDetails.order_number} onChange={handleTopicChange} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Content Blocks</CardTitle>
                    <CardDescription>Click any block to edit its content.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-6">
                            {learningStyles.map(ls => (<TabsTrigger key={ls.id} value={ls.id}>{ls.title}</TabsTrigger>))}
                        </TabsList>
                        {learningStyles.map(ls => (
                            <TabsContent key={ls.id} value={ls.id} className="mt-4">
                                <div className="space-y-4">
                                    {contentBlocks.filter(b => b.learning_style === ls.id).sort((a,b) => a.order_number - b.order_number).map((block, index) => (
                                        <div key={block.id} onClick={() => openEditDialog(block)} className="p-4 border rounded-md bg-background hover:bg-muted/50 cursor-pointer transition-colors">
                                            <p className="font-mono text-xs text-muted-foreground">BLOCK {index + 1}: {block.block_type.toUpperCase()}</p>
                                            <div className="mt-2 p-2 border-l-4 pointer-events-none">
                                                {block.block_type === 'text' && <div className="text-sm line-clamp-2" dangerouslySetInnerHTML={{ __html: block.block_data.content }} />}
                                                {block.block_type === 'code' && <pre className="text-sm bg-muted p-2 rounded-md truncate"><code>{block.block_data.code}</code></pre>}
                                                {block.block_type === 'table' && <p className="text-sm text-muted-foreground italic">Table with {block.block_data.headers.length} columns and {block.block_data.rows.length} rows.</p>}
                                            </div>
                                        </div>
                                    ))}
                                    {contentBlocks.filter(b => b.learning_style === ls.id).length === 0 && (<p className="text-sm text-center text-muted-foreground py-8">No content blocks for this learning style yet.</p>)}
                                </div>
                            </TabsContent>
                        ))}
                    </Tabs>
                    <div className="mt-6 flex gap-4 border-t pt-6">
                        <Button variant="secondary" onClick={() => handleAddBlock('text')}><PlusCircle className="mr-2 h-4 w-4" />Add Text Block</Button>
                        <Button variant="secondary" onClick={() => handleAddBlock('code')}><PlusCircle className="mr-2 h-4 w-4" />Add Code Block</Button>
                        <Button variant="secondary" onClick={() => handleAddBlock('table')}><Table className="mr-2 h-4 w-4" />Add Table Block</Button>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Edit Content Block</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        {editingBlock?.block_type === 'text' && <RichTextEditor content={currentBlockContent} onChange={setCurrentBlockContent} />}
                        {editingBlock?.block_type === 'code' && <CodeEditor initialCode={currentBlockContent} onChange={(value) => setCurrentBlockContent(value || '')} />}
                        {editingBlock?.block_type === 'table' && 
                            <div>
                                <Label>Table Data (JSON)</Label>
                                <Textarea value={currentBlockContent} onChange={(e) => setCurrentBlockContent(e.target.value)} className="min-h-[300px] font-mono"/>
                            </div>
                        }
                    </div>
                    <DialogFooter className="justify-between">
                        <Button variant="destructive" onClick={handleDeleteBlock} disabled={isSaving}>
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4" />}
                        </Button>
                        <div>
                            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                            <Button onClick={handleUpdateBlock} disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}