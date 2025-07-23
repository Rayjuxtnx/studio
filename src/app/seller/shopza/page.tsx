
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon, Building, MapPin, CheckCircle, Flame, Mail, Globe, Users, Megaphone, Video } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { TimeAgo } from '@/components/shared/time-ago';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProducts } from '@/hooks/use-products';
import type { Product } from '@/lib/types';
import Link from 'next/link';


export default function ShopZaProfilePage() {
    const { toast } = useToast();
    const { user: currentUser, toggleFollow } = useAuth();
    const { products } = useProducts();
    const [announcements, setAnnouncements] = React.useState<Product[]>([]);

    React.useEffect(() => {
        const adPosts = products.filter(p => p.isAd);
        setAnnouncements(adPosts);
    }, [products]);


    const handleFollow = () => {
        if (!currentUser) {
            toast({
                title: "Login Required",
                description: "You need to be logged in to follow a profile.",
                variant: "destructive"
            });
            return;
        }
        toggleFollow('shopza');
    }
    
    const isFollowing = currentUser?.following?.includes('shopza') ?? false;

  return (
    <div className="bg-muted/40 min-h-screen">
        <div className="h-48 bg-gradient-to-r from-primary to-accent" />
        <div className="container mx-auto px-4 -mt-24 pb-12">
           <header className="relative bg-card rounded-lg shadow-lg p-8 mb-8">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="-mt-20 md:-mt-24 flex-shrink-0">
                         <div className="h-32 w-32 rounded-full bg-card flex items-center justify-center p-2 shadow-md">
                             <Image src="/logo.svg" alt="Shop Za Africa Logo" width={128} height={128} />
                         </div>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-3">
                            <h1 className="text-4xl font-bold font-headline">Shop Za Africa</h1>
                            <CheckCircle className="h-8 w-8 text-primary fill-primary/20" />
                        </div>
                        <p className="text-muted-foreground mt-2">Africa's Digital City. Empowering commerce, services, and opportunity across the continent.</p>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 text-muted-foreground mt-4">
                            <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4" />
                                <span>Nairobi, Kenya</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4" />
                                <span>shopza.africa</span>
                            </div>
                             <div className="flex items-center gap-2">
                                <UserIcon className="h-4 w-4" />
                                <span>CEO: Philip Otieno Onyango</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0">
                        <Button onClick={handleFollow} variant={isFollowing ? 'secondary' : 'default'}>
                            <Users className="mr-2 h-4 w-4" />
                            {isFollowing ? 'Following' : 'Follow'}
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                <Card>
                    <CardContent className="p-0">
                        <Tabs defaultValue="about">
                            <div className="border-b">
                                <TabsList className="p-4">
                                    <TabsTrigger value="about">About</TabsTrigger>
                                    <TabsTrigger value="announcements">Announcements</TabsTrigger>
                                </TabsList>
                            </div>
                            <TabsContent value="about" className="p-6 space-y-6">
                                <div>
                                    <h3 className="font-headline text-xl font-bold mb-2">Our Mission</h3>
                                    <p className="text-sm italic text-muted-foreground">"To build a single, unified digital platform where commerce, services, opportunities, and finance converge, empowering every African to connect, transact, and prosper."</p>
                                </div>
                                <div>
                                    <h3 className="font-headline text-xl font-bold mb-2">About Us</h3>
                                    <p className="text-sm text-muted-foreground">Shop Za Africa is more than a marketplace; it's a digital ecosystem designed to connect the entire African continent. We are building the tools for a new era of pan-African prosperity.</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <a href="mailto:support@shopza.africa" className="text-sm hover:underline">support@shopza.africa</a>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="announcements" className="p-6 space-y-6">
                                {announcements.map((announcement, index) => (
                                    <div key={index} className="pb-4 border-b last:border-b-0">
                                        <h4 className="font-semibold text-lg">{announcement.name}</h4>
                                        <p className="text-xs text-muted-foreground mb-2">
                                            <TimeAgo date={announcement.createdAt || new Date()} />
                                        </p>
                                        <p className="text-sm text-muted-foreground">{announcement.description}</p>
                                        {announcement.videoUrl && (
                                            <Button asChild variant="secondary" className="mt-2">
                                                <Link href={announcement.videoUrl} target="_blank">
                                                    <Video className="mr-2 h-4 w-4" />
                                                    Watch Video
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                {announcements.length === 0 && (
                                    <div className="text-center py-10 text-muted-foreground">No announcements have been posted yet.</div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </main>
        </div>
    </div>
  );
}
