
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Eye, Users, ShieldCheck, ShieldOff, UserX, Lock, Unlock } from 'lucide-react';
import type { User } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { isAfter } from 'date-fns';

export default function AdminPage() {
    const { toast } = useToast();
    const [allUsers, setAllUsers] = React.useState<User[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');

    React.useEffect(() => {
        try {
            const usersFromStorage = localStorage.getItem('users');
            if (usersFromStorage) {
                setAllUsers(JSON.parse(usersFromStorage));
            }
        } catch (error) {
            console.error("Failed to load users from storage", error);
        }
    }, []);

    const updateUserInStateAndStorage = (updatedUser: User) => {
        const newUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
        setAllUsers(newUsers);
        localStorage.setItem('users', JSON.stringify(newUsers));
    };
    
    const handleKycAction = (userId: string, newStatus: 'verified' | 'rejected') => {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            const updatedUser: User = {
                ...user,
                kyc: {
                    ...user.kyc,
                    idType: user.kyc?.idType || 'national_id',
                    idNumber: user.kyc?.idNumber || 'N/A',
                    documentUrl: user.kyc?.documentUrl || '',
                    status: newStatus,
                }
            };
            updateUserInStateAndStorage(updatedUser);
            toast({
                title: `User KYC ${newStatus}`,
                description: `${user.name}'s KYC status has been updated.`,
            });
        }
    };

    const handleFreezeAction = (userId: string, newStatus: 'active' | 'frozen') => {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            const updatedUser: User = {
                ...user,
                status: newStatus,
            };
            updateUserInStateAndStorage(updatedUser);
            toast({
                title: `User Account ${newStatus}`,
                description: `${user.name}'s account has been ${newStatus}.`,
            });
        }
    };

    const filteredUsers = allUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pendingVerifications = filteredUsers.filter(u => u.kyc?.status === 'pending');
    const verifiedUsers = filteredUsers.filter(u => u.kyc?.status === 'verified');

    const UserTable = ({ users }: { users: User[] }) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Account Status</TableHead>
                    <TableHead>KYC</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.length > 0 ? (
                    users.map((user: User) => {
                        const isLocked = user.accountLockedUntil && isAfter(new Date(user.accountLockedUntil), new Date());
                        const accountStatus = isLocked ? 'Locked' : user.status === 'frozen' ? 'Frozen' : 'Active';
                        
                        return (
                            <TableRow key={user.id}>
                                <TableCell className="flex items-center gap-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.image} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-xs text-muted-foreground">{user.email}</p>
                                    </div>
                                </TableCell>
                                <TableCell className="capitalize">{user.role}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        accountStatus === 'Locked' || accountStatus === 'Frozen' ? 'destructive' : 'default'
                                    }>
                                        <div className='flex items-center gap-1'>
                                            {accountStatus === 'Locked' && <Lock className="h-3 w-3" />}
                                            {accountStatus === 'Frozen' && <UserX className="h-3 w-3" />}
                                            {accountStatus}
                                        </div>
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={
                                    user.kyc?.status === 'verified' ? 'default' :
                                    user.kyc?.status === 'pending' ? 'secondary' :
                                    user.kyc?.status === 'rejected' ? 'destructive' : 'outline'
                                    }>
                                    {user.kyc?.status || 'unverified'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right space-x-1">
                                    <Button variant="ghost" size="icon" asChild>
                                        <Link href={`/seller/${user.id}`}>
                                            <Eye className="h-4 w-4" />
                                        </Link>
                                    </Button>
                                    {user.kyc?.status === 'verified' ? (
                                        <Button variant="ghost" size="icon" onClick={() => handleKycAction(user.id, 'rejected')}>
                                            <ShieldOff className="h-4 w-4 text-orange-500" />
                                        </Button>
                                    ) : (
                                        <Button variant="ghost" size="icon" onClick={() => handleKycAction(user.id, 'verified')} disabled={!user.kyc}>
                                            <ShieldCheck className="h-4 w-4 text-green-500" />
                                        </Button>
                                    )}
                                    {user.status === 'frozen' ? (
                                        <Button variant="ghost" size="icon" onClick={() => handleFreezeAction(user.id, 'active')}>
                                            <Unlock className="h-4 w-4 text-green-500" />
                                        </Button>
                                    ) : (
                                        <Button variant="ghost" size="icon" onClick={() => handleFreezeAction(user.id, 'frozen')}>
                                            <UserX className="h-4 w-4 text-destructive" />
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        )
                    })
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No users match your search.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
        <Users className="h-8 w-8 text-primary" />
        User Management
      </h1>

      <Card>
        <CardHeader>
            <CardTitle>Manage Platform Users</CardTitle>
            <CardDescription>Review, verify, and manage all user accounts on the platform.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="all">
                <div className="flex items-center justify-between">
                    <TabsList>
                        <TabsTrigger value="all">All Users</TabsTrigger>
                        <TabsTrigger value="pending">Pending KYC</TabsTrigger>
                        <TabsTrigger value="verified">Verified Users</TabsTrigger>
                    </TabsList>
                    <div className="w-full max-w-sm">
                        <Input 
                            placeholder="Search by name, email, or role..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <TabsContent value="all" className="mt-4">
                    <UserTable users={filteredUsers} />
                </TabsContent>
                <TabsContent value="pending" className="mt-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>ID Type</TableHead>
                            <TableHead>ID Number</TableHead>
                            <TableHead>Document</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingVerifications.length > 0 ? (
                            pendingVerifications.map((user) => (
                                <TableRow key={user.id}>
                                <TableCell className="flex items-center gap-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.image} />
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <span>{user.name}</span>
                                </TableCell>
                                <TableCell className="uppercase">{user.kyc?.idType?.replace('_', ' ')}</TableCell>
                                <TableCell>{user.kyc?.idNumber}</TableCell>
                                <TableCell>
                                    {user.kyc?.documentUrl ? (
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" size="sm" className="gap-2">
                                                    <Eye className="h-4 w-4" /> View
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-xl">
                                                <DialogHeader>
                                                    <DialogTitle>KYC Document for {user.name}</DialogTitle>
                                                    <DialogDescription>ID Type: {user.kyc?.idType?.replace('_', ' ')} | ID Number: {user.kyc?.idNumber}</DialogDescription>
                                                </DialogHeader>
                                                <div className="relative w-full aspect-video mt-4">
                                                    <Image src={user.kyc.documentUrl} alt="KYC Document" fill className="object-contain rounded-md" />
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    ) : (
                                        <span className="text-muted-foreground text-xs">No Doc</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-green-50 hover:bg-green-100 text-green-600" onClick={() => handleKycAction(user.id, 'verified')}>
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-red-50 hover:bg-red-100 text-red-600" onClick={() => handleKycAction(user.id, 'rejected')}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                                </TableRow>
                            ))
                            ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                No pending verifications.
                                </TableCell>
                            </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TabsContent>
                <TabsContent value="verified" className="mt-4">
                     <UserTable users={verifiedUsers} />
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
