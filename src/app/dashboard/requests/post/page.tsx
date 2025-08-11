
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRequests } from '@/hooks/use-requests';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Megaphone, Paperclip, X } from 'lucide-react';
import Link from 'next/link';

export default function PostRequestPage() {
  const { addRequest } = useRequests();
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [requestTitle, setRequestTitle] = React.useState('');
  const [requestDescription, setRequestDescription] = React.useState('');
  const [requestCategory, setRequestCategory] = React.useState('');
  const [requestLocation, setRequestLocation] = React.useState('');
  const [requestBudget, setRequestBudget] = React.useState('');
  const [requestTimeline, setRequestTimeline] = React.useState('');
  const [attachments, setAttachments] = React.useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setAttachments(Array.from(event.target.files));
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  }

  const handlePostRequest = () => {
    if (!user) {
        toast({ title: "Login Required", description: "You must be logged in to post a request.", variant: "destructive"});
        router.push('/login');
        return;
    }
    if (!requestTitle || !requestDescription || !requestCategory || !requestLocation) {
        toast({ title: "Missing Information", description: "Please fill in Title, Description, Category, and Location to post a request.", variant: "destructive"});
        return;
    }

    addRequest({
        title: requestTitle,
        description: requestDescription,
        category: requestCategory as any,
        location: requestLocation,
        timeline: requestTimeline,
        budget: requestBudget ? parseFloat(requestBudget) : undefined,
        attachments: attachments,
    });
    
    toast({
        title: "Request Posted!",
        description: "Your request is now live on the public feed."
    });

    // Reset form and navigate to the requests page
    setRequestTitle('');
    setRequestDescription('');
    setRequestCategory('');
    setRequestLocation('');
    setRequestBudget('');
    setRequestTimeline('');
    setAttachments([]);
    router.push('/requests');
  };

  return (
    <div className="space-y-8">
        <h1 className="text-3xl font-bold font-headline">Post a New Request</h1>
        <Card className="p-6 max-w-4xl mx-auto shadow-lg">
            <CardHeader>
                <CardTitle>What do you need?</CardTitle>
                <CardDescription>Fill out the form below. The more details you provide, the better the offers you'll receive.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="request-title">Request Title</Label>
                        <Input 
                            id="request-title" 
                            placeholder="e.g., A size 12 blue dress for a wedding" 
                            value={requestTitle}
                            onChange={(e) => setRequestTitle(e.target.value)}
                        />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="request-description">Description</Label>
                        <Textarea 
                            id="request-description" 
                            placeholder="Provide more details, like color, material, specific features, or what problem you need solved..."
                            value={requestDescription}
                            onChange={(e) => setRequestDescription(e.target.value)}
                            className="min-h-[120px]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="request-category">Category</Label>
                        <Select value={requestCategory} onValueChange={setRequestCategory}>
                            <SelectTrigger id="request-category">
                                <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Product">Product</SelectItem>
                                <SelectItem value="Service">Service</SelectItem>
                                <SelectItem value="Accommodation">Accommodation</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="request-location">Location</Label>
                        <Input 
                            id="request-location" 
                            placeholder="e.g., Accra, Ghana" 
                            value={requestLocation}
                            onChange={(e) => setRequestLocation(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="request-timeline">Preferred Timeline</Label>
                        <Input 
                            id="request-timeline" 
                            placeholder="e.g., Within 1 week, ASAP" 
                            value={requestTimeline}
                            onChange={(e) => setRequestTimeline(e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="request-budget">Budget (KES, Optional)</Label>
                        <Input 
                            id="request-budget" 
                            type="number" 
                            placeholder="e.g., 5000" 
                            value={requestBudget}
                            onChange={(e) => setRequestBudget(e.target.value)}
                        />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label htmlFor="request-attachments">Attachments (Optional)</Label>
                         <Button type="button" variant="outline" className="w-full justify-start gap-2" onClick={() => fileInputRef.current?.click()}>
                            <Paperclip className="h-4 w-4" />
                            <span>Add Photos or Documents</span>
                        </Button>
                        <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />
                        
                        {attachments.length > 0 && (
                            <div className="space-y-2 pt-2">
                                {attachments.map((file, index) => (
                                    <div key={index} className="flex items-center justify-between text-sm p-2 bg-muted rounded-md">
                                        <span>{file.name}</span>
                                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveAttachment(index)}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="md:col-span-2 flex flex-col sm:flex-row gap-2">
                        <Button size="lg" className="w-full" onClick={handlePostRequest}>
                            <Megaphone className="mr-2 h-5 w-5" />
                            Post Your Request
                        </Button>
                         <Button size="lg" variant="outline" className="w-full" asChild>
                            <Link href="/requests">View Public Feed</Link>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
