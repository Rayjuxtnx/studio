
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Briefcase, Send } from 'lucide-react';

export default function PostJobPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [formState, setFormState] = React.useState({
    title: '',
    company: user?.businessName || '',
    location: '',
    type: '',
    description: '',
    skills: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };
  
  const handleSelectChange = (value: string) => {
    setFormState({ ...formState, type: value });
  };

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({ title: "Login Required", description: "You must be logged in to post a job.", variant: "destructive"});
        router.push('/login');
        return;
    }
    if (!formState.title || !formState.company || !formState.location || !formState.type || !formState.description) {
        toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive"});
        return;
    }

    const newJob = {
      ...formState,
      skills: formState.skills.split(',').map(s => s.trim()),
      posterId: user.id,
      createdAt: new Date().toISOString(),
    };
    
    try {
        const existingJobs = JSON.parse(localStorage.getItem('jobs') || '[]');
        localStorage.setItem('jobs', JSON.stringify([newJob, ...existingJobs]));
        
        toast({
            title: "Job Posted!",
            description: "Your job listing is now live on the marketplace."
        });

        router.push('/jobs');
    } catch (error) {
         toast({
            title: "Error",
            description: "Could not post your job. Please try again.",
            variant: "destructive"
        });
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-3xl flex items-center gap-3">
                        <Briefcase className="h-8 w-8 text-primary" />
                        Post a Job Opening
                    </CardTitle>
                    <CardDescription>Fill out the form below to find the right talent for your needs.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handlePostJob} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="title">Job Title</Label>
                                <Input id="title" name="title" placeholder="e.g., Senior Frontend Developer" value={formState.title} onChange={handleChange} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="company">Company Name</Label>
                                <Input id="company" name="company" placeholder="e.g., Shop Za Africa" value={formState.company} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input id="location" name="location" placeholder="e.g., Nairobi, Kenya (Remote)" value={formState.location} onChange={handleChange} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="type">Job Type</Label>
                                <Select onValueChange={handleSelectChange} value={formState.type} required>
                                    <SelectTrigger id="type">
                                        <SelectValue placeholder="Select job type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Full-time">Full-time</SelectItem>
                                        <SelectItem value="Part-time">Part-time</SelectItem>
                                        <SelectItem value="Contract">Contract</SelectItem>
                                        <SelectItem value="Internship">Internship</SelectItem>
                                        <SelectItem value="Freelance">Freelance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="description">Job Description</Label>
                            <Textarea id="description" name="description" placeholder="Provide details about the role, responsibilities, and requirements..." className="min-h-[150px]" value={formState.description} onChange={handleChange} required />
                        </div>
                        
                         <div className="space-y-2">
                            <Label htmlFor="skills">Required Skills (Optional)</Label>
                            <Input id="skills" name="skills" placeholder="e.g., React, Node.js, Graphic Design" value={formState.skills} onChange={handleChange} />
                            <p className="text-xs text-muted-foreground">Separate skills with a comma.</p>
                        </div>
                        
                        <Button type="submit" size="lg">
                            <Send className="mr-2 h-4 w-4" />
                            Post Job
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
