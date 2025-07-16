
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, PlusCircle, Search, Settings, ShieldCheck, Crown } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

// Mock data - in a real app, this would come from a database
const mockUserAlliances = [
  {
    id: 'alliance_1',
    name: 'Nairobi Art Collective',
    image: 'https://placehold.co/100x100.png',
    members: 12,
    role: 'Founder',
  },
  {
    id: 'alliance_2',
    name: 'East African Leather Artisans',
    image: 'https://placehold.co/100x100.png',
    members: 25,
    role: 'Contributor',
  },
];

const mockDiscoverAlliances = [
    {
        id: 'alliance_3',
        name: 'Ghanaian Weavers Guild',
        image: 'https://placehold.co/100x100.png',
        members: 42,
        description: 'Preserving and promoting the art of Kente weaving.'
    },
    {
        id: 'alliance_4',
        name: 'Lagos Tech Innovators',
        image: 'https://placehold.co/100x100.png',
        members: 8,
        description: 'A network of software developers and designers available for freelance projects.'
    }
];

const roleIconMap: { [key: string]: React.ElementType } = {
  Founder: Crown,
  Moderator: ShieldCheck,
  Contributor: Users,
};

const roleVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Founder: 'default',
  Moderator: 'secondary',
  Contributor: 'outline',
};


export default function AlliancesPage() {
    const { user } = useAuth();
    const { toast } = useToast();

    const handleComingSoon = () => {
        toast({
            title: "Feature Coming Soon!",
            description: "Creating new alliances will be available in a future update."
        });
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
                    <Users className="h-8 w-8 text-primary" />
                    My Alliances
                </h1>
                <Button onClick={handleComingSoon}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Alliance
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Memberships</CardTitle>
                    <CardDescription>Alliances you are currently a part of.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Alliance</TableHead>
                                <TableHead>Members</TableHead>
                                <TableHead>Your Role</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockUserAlliances.length > 0 ? (
                                mockUserAlliances.map((alliance) => {
                                    const RoleIcon = roleIconMap[alliance.role] || Users;
                                    return (
                                        <TableRow key={alliance.id}>
                                            <TableCell className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={alliance.image} />
                                                    <AvatarFallback>{alliance.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <span className="font-medium">{alliance.name}</span>
                                            </TableCell>
                                            <TableCell>{alliance.members}</TableCell>
                                            <TableCell>
                                                <Badge variant={roleVariantMap[alliance.role] || 'outline'}>
                                                    <RoleIcon className="mr-2 h-4 w-4" />
                                                    {alliance.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon">
                                                    <Settings className="h-4 w-4" />
                                                    <span className="sr-only">Manage</span>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        You are not a member of any alliances yet.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Discover Alliances</CardTitle>
                    <CardDescription>Find and join networks of sellers to collaborate with.</CardDescription>
                    <div className="pt-4">
                         <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search for alliances..." className="pl-10" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                     {mockDiscoverAlliances.map((alliance) => (
                        <Card key={alliance.id} className="flex items-center p-4 gap-4">
                             <Avatar className="h-12 w-12">
                                <AvatarImage src={alliance.image} />
                                <AvatarFallback>{alliance.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-grow">
                                <h4 className="font-semibold">{alliance.name}</h4>
                                <p className="text-sm text-muted-foreground">{alliance.description}</p>
                                <p className="text-xs text-muted-foreground">{alliance.members} members</p>
                            </div>
                            <Button variant="secondary">Request to Join</Button>
                        </Card>
                     ))}
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full">Load More</Button>
                </CardFooter>
            </Card>
        </div>
    );
}
