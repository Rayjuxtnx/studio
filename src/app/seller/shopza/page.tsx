
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon, Building, MapPin, CheckCircle, Flame, Mail, Globe, Users } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { useToast } from '@/hooks/use-toast';


export default function ShopZaProfilePage() {
    const { toast } = useToast();

    const handleFollow = () => {
        toast({
            title: "Followed!",
            description: "You are now following Shop Za Africa."
        })
    }

  return (
    <div className="bg-muted/40 min-h-screen">
        <div className="h-48 bg-gradient-to-r from-primary to-accent" />
        <div className="container mx-auto px-4 -mt-24 pb-12">
           <header className="relative bg-card rounded-lg shadow-lg p-8 mb-12">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="-mt-20 md:-mt-24 flex-shrink-0">
                         <div className="h-32 w-32 rounded-full bg-card flex items-center justify-center p-2 shadow-md">
                             <Logo className="h-full w-full" />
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
                        <Button onClick={handleFollow}>
                            <Users className="mr-2 h-4 w-4" />
                            Follow
                        </Button>
                    </div>
                </div>
            </header>

             <main>
                <h2 className="text-2xl font-bold font-headline mb-8">Official Announcements & Products</h2>
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Flame className="mx-auto h-16 w-16 text-muted-foreground" />
                    <h3 className="mt-4 text-xl font-semibold">Content Coming Soon</h3>
                    <p className="mt-1 text-muted-foreground">
                        Official products and announcements from Shop Za Africa will appear here.
                    </p>
                </div>
            </main>
        </div>
    </div>
  );
}

    