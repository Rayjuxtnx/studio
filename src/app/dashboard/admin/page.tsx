
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Eye, Users, ShieldCheck } from 'lucide-react';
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


export default function AdminPage() {
    const { toast } = useToast();
    const [allUsers, setAllUsers] = React.useState<User[]>([]);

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
                title: `User ${newStatus}`,
                description: `${user.name}'s KYC status has been updated.`,
            });
        }
    };


    const pendingVerifications = allUsers.filter(u => u.kyc?.status === 'pending');
    const recentUsers = allUsers.sort((a, b) => (b.id > a.id ? 1 : -1)).slice(0, 5);


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
        <Users className="h-8 w-8 text-primary" />
        User Management
      </h1>

       <Card>
          <CardHeader>
            <CardTitle>Pending KYC Verifications</CardTitle>
            <CardDescription>Review and approve or reject new seller identity submissions.</CardDescription>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent User Signups</CardTitle>
            <CardDescription>A list of the newest members of the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>KYC Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentUsers.length > 0 ? (
                  recentUsers.map((user: User) => (
                    <TableRow key={user.id}>
                       <TableCell className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={user.image} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{user.name}</span>
                      </TableCell>
                      <TableCell className="capitalize">{user.role}</TableCell>
                       <TableCell>
                        <Badge variant={
                          user.kyc?.status === 'verified' ? 'default' :
                          user.kyc?.status === 'pending' ? 'secondary' :
                          user.kyc?.status === 'rejected' ? 'destructive' : 'outline'
                        }>
                          {user.kyc?.status || 'Unverified'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={`/seller/${user.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Profile
                            </Link>
                        </Button>
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => handleKycAction(user.id, 'verified')} 
                            disabled={user.kyc?.status === 'verified'}
                            className="gap-2"
                        >
                            <ShieldCheck className="h-4 w-4" />
                            Grant Verification
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No recent users.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

    </div>
  );
}
