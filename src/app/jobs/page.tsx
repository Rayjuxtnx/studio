
'use client';

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Briefcase, Search, MapPin, Clock, User, MessageSquare, Star } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const jobOpenings = [
    {
        title: 'Social Media Manager',
        company: 'Lagos Fashion Week',
        location: 'Lagos, Nigeria',
        type: 'Contract',
        skills: ['Social Media', 'Marketing', 'Fashion']
    },
    {
        title: 'Full-Stack Developer (React & Node)',
        company: 'Fintech Innovators',
        location: 'Kigali, Rwanda (Remote)',
        type: 'Full-time',
        skills: ['React', 'Node.js', 'TypeScript']
    },
    {
        title: 'Customer Support Representative',
        company: 'AfriConnect Telecom',
        location: 'Accra, Ghana',
        type: 'Full-time',
        skills: ['Customer Service', 'Communication']
    },
];

const freelancers = [
    {
        name: 'Amina Diallo',
        title: 'UI/UX Designer & Researcher',
        location: 'Dakar, Senegal',
        rate: 'KES 4,500/hr',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman portrait',
        skills: ['Figma', 'User Research', 'Prototyping'],
        rating: 4.9,
    },
    {
        name: 'Juma Mwangi',
        title: 'Mobile App Developer (Flutter)',
        location: 'Nairobi, Kenya',
        rate: 'KES 5,000/hr',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'man portrait',
        skills: ['Flutter', 'Firebase', 'Dart'],
        rating: 5.0,
    },
    {
        name: 'Folake Adebayo',
        title: 'Content Writer & SEO Specialist',
        location: 'Ibadan, Nigeria',
        rate: 'KES 3,000/hr',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman writing',
        skills: ['Copywriting', 'SEO', 'Content Strategy'],
        rating: 4.8,
    },
];

export default function JobsPage() {
    return (
        <>
            <section className="bg-card py-20">
                <div className="container mx-auto px-4 text-center">
                    <Briefcase className="mx-auto h-16 w-16 text-primary mb-4" />
                    <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
                        The Pan-African Talent Marketplace
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                        Discover job opportunities and connect with skilled freelancers from across the continent.
                    </p>
                    <div className="relative max-w-2xl mx-auto">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input placeholder="Search by role, skill, or keyword..." className="pl-12 h-12" />
                        <Button className="absolute right-2 top-1/2 -translate-y-1/2">Search</Button>
                    </div>
                </div>
            </section>

            <section className="py-16">
                <div className="container mx-auto px-4">
                    <Tabs defaultValue="find-job">
                        <div className="flex justify-center mb-8">
                             <TabsList>
                                <TabsTrigger value="find-job">Find a Job</TabsTrigger>
                                <TabsTrigger value="find-freelancer">Find a Freelancer</TabsTrigger>
                            </TabsList>
                        </div>
                        <TabsContent value="find-job">
                           <div className="max-w-4xl mx-auto space-y-6">
                             {jobOpenings.map((job) => (
                                 <Card key={job.title} className="hover:border-primary/50 transition-colors">
                                    <CardHeader>
                                        <CardTitle>{job.title}</CardTitle>
                                        <CardDescription>{job.company}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex items-center gap-6 text-sm text-muted-foreground">
                                       <div className="flex items-center gap-2">
                                           <MapPin className="h-4 w-4" />
                                           <span>{job.location}</span>
                                       </div>
                                        <div className="flex items-center gap-2">
                                           <Clock className="h-4 w-4" />
                                           <span>{job.type}</span>
                                       </div>
                                    </CardContent>
                                    <CardFooter className="flex-col items-start gap-4">
                                        <div className="flex flex-wrap gap-2">
                                            {job.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                                        </div>
                                        <Button>Apply Now</Button>
                                    </CardFooter>
                                </Card>
                            ))}
                           </div>
                        </TabsContent>
                        <TabsContent value="find-freelancer">
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {freelancers.map((freelancer) => (
                                     <Card key={freelancer.name} className="flex flex-col">
                                        <CardContent className="pt-6 flex flex-col items-center text-center">
                                            <Avatar className="h-24 w-24 mb-4">
                                                <AvatarImage src={freelancer.image} data-ai-hint={freelancer['data-ai-hint']} />
                                                <AvatarFallback>{freelancer.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <h3 className="font-semibold text-lg">{freelancer.name}</h3>
                                            <p className="text-primary font-medium">{freelancer.title}</p>
                                            <p className="text-sm text-muted-foreground mt-1">{freelancer.location}</p>
                                            <div className="flex items-center gap-1 mt-2">
                                                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                                                <span className="font-semibold">{freelancer.rating}</span>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="flex-col items-stretch gap-2 p-4">
                                            <Button>
                                                <MessageSquare className="mr-2 h-4 w-4" />
                                                Contact for Quote
                                            </Button>
                                            <Button variant="outline">View Profile</Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                             </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </section>
        </>
    );
}
