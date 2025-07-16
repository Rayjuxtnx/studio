
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart2, Briefcase, FileCheck2, ShieldAlert, Users, Wallet, Check, X, Eye } from 'lucide-react';
import Link from 'next/link';
import type { User } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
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
            const updatedUser = {
                ...user,
                kyc: {
                    ...user.kyc,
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

    const overviewCards = [
      { title: "Active Users", value: allUsers.length.toString(), icon: Users, description: "Total registered users" },
      { title: "Platform Revenue", value: "KES 0", icon: Wallet, description: "This month's earnings" },
      { title: "Pending Verifications", value: pendingVerifications.length.toString(), icon: FileCheck2, description: "Awaiting KYC approval" },
      { title: "Open Disputes", value: "0", icon: ShieldAlert, description: "Needing resolution" },
    ];


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Admin Control Panel</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2">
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
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">View</Button>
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

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Access key management areas.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button asChild variant="outline">
              <Link href="#">
                <Users className="mr-2 h-4 w-4" /> Manage Users
              </Link>
            </Button>
            <Button asChild variant="outline">
               <Link href="#">
                <Briefcase className="mr-2 h-4 w-4" /> Manage Listings
              </Link>
            </Button>
            <Button asChild variant="outline">
               <Link href="#">
                <BarChart2 className="mr-2 h-4 w-4" /> View Financials
              </Link>
            </Button>
             <Button asChild variant="outline">
               <Link href="#">
                <ShieldAlert className="mr-2 h-4 w-4" /> Handle Disputes
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
