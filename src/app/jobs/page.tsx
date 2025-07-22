
'use client';

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Briefcase, Search, MapPin, Clock, User, MessageSquare, Star, PlusCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

const jobOpenings = [
    {
        title: 'Graphic Designer for E-commerce Banners',
        company: 'Adjoa Creations',
        location: 'Accra, Ghana (Remote)',
        type: 'Contract',
        skills: ['Photoshop', 'Illustrator', 'Canva'],
    },
    {
        title: 'Customer Service Representative',
        company: 'Yirgacheffe Gold',
        location: 'Addis Ababa, Ethiopia',
        type: 'Part-time',
        skills: ['Communication', 'English', 'CRM'],
    },
    {
        title: 'Social Media Manager',
        company: 'Krobo Beads Co.',
        location: 'Lagos, Nigeria (Remote)',
        type: 'Full-time',
        skills: ['Marketing', 'Facebook Ads', 'Content Creation'],
    }
];

const freelancers = [
    {
        name: 'Chioma Okoro',
        title: 'Full-Stack Developer',
        location: 'Lagos, Nigeria',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman portrait tech',
        rating: '4.9',
    },
    {
        name: 'Kwame Mensah',
        title: 'Product Photographer',
        location: 'Nairobi, Kenya',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'man portrait creative',
        rating: '5.0',
    },
    {
        name: 'Fatima Al-Sayed',
        title: 'Arabic-English Translator',
        location: 'Cairo, Egypt',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman portrait professional',
        rating: '4.8',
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
                    <div className="flex justify-center gap-4 mb-8">
                        <Button size="lg">
                            <PlusCircle className="mr-2 h-5 w-5" />
                            Post a Job
                        </Button>
                    </div>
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
                             {jobOpenings.length > 0 ? jobOpenings.map((job) => (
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
                                            {job.skills.map((skill: string) => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                                        </div>
                                        <Button>Apply Now</Button>
                                    </CardFooter>
                                </Card>
                            )) : (
                                <div className="text-center py-20">
                                    <Briefcase className="mx-auto h-24 w-24 text-muted-foreground" />
                                    <h2 className="mt-4 text-2xl font-bold font-headline">No Jobs Posted</h2>
                                    <p className="mt-2 text-muted-foreground">There are currently no job opportunities listed. Check back soon!</p>
                                </div>
                            )}
                           </div>
                        </TabsContent>
                        <TabsContent value="find-freelancer">
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {freelancers.length > 0 ? freelancers.map((freelancer) => (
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
                                )) : (
                                    <div className="col-span-full text-center py-20">
                                        <User className="mx-auto h-24 w-24 text-muted-foreground" />
                                        <h2 className="mt-4 text-2xl font-bold font-headline">No Freelancers Available</h2>
                                        <p className="mt-2 text-muted-foreground">The freelancer marketplace is launching soon. Stay tuned!</p>
                                    </div>
                                )}
                             </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </section>
        </>
    );
}
