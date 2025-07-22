
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Eye, Users, ShieldCheck, ShieldOff, UserX, Lock, Unlock, FileCheck2, UserCheck, UserPlus, MoreHorizontal, Trash2, Building2, Fingerprint } from 'lucide-react';
import type { User, UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isAfter } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


export default function AdminUsersPage() {
    const { toast } = useToast();
    const { user: adminUser } = useAuth();
    const router = useRouter();
    const [allUsers, setAllUsers] = React.useState<User[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [activeTab, setActiveTab] = React.useState('all');

    // State for the "Add User" dialog
    const [isAddUserDialogOpen, setIsAddUserDialogOpen] = React.useState(false);
    const [newUserName, setNewUserName] = React.useState('');
    const [newUserEmail, setNewUserEmail] = React.useState('');
    const [newUserPassword, setNewUserPassword] = React.useState('');
    const [newUserRole, setNewUserRole] = React.useState<UserRole>('buyer');


    React.useEffect(() => {
        try {
            const usersFromStorage = localStorage.getItem('users');
            if (usersFromStorage) {
                // Filter out any potential admin users from the display list
                const regularUsers = JSON.parse(usersFromStorage).filter((u: User) => u.role !== 'admin');
                setAllUsers(regularUsers);
            }
        } catch (error) {
            console.error("Failed to load users from storage", error);
        }
    }, []);
    
    const persistUsers = (users: User[]) => {
        // We only persist non-admin users.
        const usersToStore = users.filter(u => u.role !== 'admin');
        localStorage.setItem('users', JSON.stringify(usersToStore));
    };

    const updateUserInStateAndStorage = (updatedUser: User) => {
        const newUsers = allUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
        setAllUsers(newUsers);
        persistUsers(newUsers);
    };
    
    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!newUserName || !newUserEmail || !newUserPassword || !newUserRole) {
            toast({ title: "Missing Information", description: "Please fill out all fields.", variant: "destructive"});
            return;
        }

        const usersFromStorage = JSON.parse(localStorage.getItem('users') || '[]');
        const userExists = usersFromStorage.some((u: User) => u.email === newUserEmail);

        if (userExists) {
            toast({ title: "User Exists", description: "A user with this email already exists.", variant: "destructive"});
            return;
        }

        const newUser: User = {
            id: `user_${Date.now().toString().slice(-6)}`,
            email: newUserEmail,
            name: newUserName,
            role: newUserRole,
            status: 'active',
            walletBalance: 0,
            virtualAccountNumber: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
            loginAttempts: 0,
        };
        
        const updatedUsers = [...usersFromStorage, newUser];
        setAllUsers(updatedUsers.filter(u => u.role !== 'admin'));
        persistUsers(updatedUsers);

        toast({ title: "User Created!", description: `${newUser.name} has been added to the system.` });

        // Reset form and close dialog
        setNewUserName('');
        setNewUserEmail('');
        setNewUserPassword('');
        setNewUserRole('buyer');
        setIsAddUserDialogOpen(false);
    }

    const handleDeleteUser = (userId: string) => {
        const userToDelete = allUsers.find(u => u.id === userId);
        if (userToDelete) {
             const newUsers = allUsers.filter(u => u.id !== userId);
             setAllUsers(newUsers);
             persistUsers(newUsers);
             toast({
                title: 'User Deleted',
                description: `User "${userToDelete.name}" has been removed from the system.`,
                variant: 'destructive'
            });
        }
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

    const handleBusinessKycAction = (userId: string, newStatus: 'verified' | 'rejected') => {
        const user = allUsers.find(u => u.id === userId);
        if (user) {
            const updatedUser: User = {
                ...user,
                kyc: {
                    ...user.kyc,
                    businessStatus: newStatus,
                }
            };
            updateUserInStateAndStorage(updatedUser);
            toast({
                title: `Business KYC ${newStatus}`,
                description: `${user.name}'s business KYC has been updated.`,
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
                title: `User Account ${newStatus === 'frozen' ? 'Frozen' : 'Unfrozen'}`,
                description: `${user.name}'s account has been ${newStatus}.`,
            });
        }
    };

    const filteredUsers = allUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const pendingKyc = filteredUsers.filter(u => u.kyc?.status === 'pending');
    const pendingBusinessKyc = filteredUsers.filter(u => u.kyc?.businessStatus === 'pending');
    
    const UserTable = ({ users }: { users: User[] }) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Unique ID</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Account Status</TableHead>
                    <TableHead>KYC</TableHead>
                    <TableHead>Business KYC</TableHead>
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
                                <TableCell>
                                    <div className="flex items-center gap-2 font-mono text-xs">
                                        <Fingerprint className="h-4 w-4 text-muted-foreground" />
                                        {user.id}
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
                                <TableCell>
                                    <Badge variant={
                                    user.kyc?.businessStatus === 'verified' ? 'default' :
                                    user.kyc?.businessStatus === 'pending' ? 'secondary' :
                                    user.kyc?.businessStatus === 'rejected' ? 'destructive' : 'outline'
                                    }>
                                    {user.kyc?.businessStatus || 'unverified'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right space-x-1">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                                <Link href={`/seller/${user.id}`}>
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View Profile
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            {user.kyc?.status === 'verified' ? (
                                                <DropdownMenuItem onClick={() => handleKycAction(user.id, 'rejected')}>
                                                    <ShieldOff className="mr-2 h-4 w-4" />
                                                    Revoke KYC
                                                </DropdownMenuItem>
                                            ) : (
                                                <DropdownMenuItem onClick={() => handleKycAction(user.id, 'verified')} disabled={!user.kyc || user.kyc.status !== 'pending'}>
                                                    <ShieldCheck className="mr-2 h-4 w-4" />
                                                    Grant KYC
                                                </DropdownMenuItem>
                                            )}
                                            {user.status === 'frozen' ? (
                                                <DropdownMenuItem onClick={() => handleFreezeAction(user.id, 'active')}>
                                                    <Unlock className="mr-2 h-4 w-4" />
                                                    Unfreeze Account
                                                </DropdownMenuItem>
                                            ) : (
                                                <DropdownMenuItem onClick={() => handleFreezeAction(user.id, 'frozen')}>
                                                    <UserX className="mr-2 h-4 w-4" />
                                                    Freeze Account
                                                </DropdownMenuItem>
                                            )}
                                            <DropdownMenuSeparator />
                                             <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem
                                                        className="text-destructive"
                                                        onSelect={(e) => e.preventDefault()}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete User
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete the user account for
                                                            <span className="font-semibold"> {user.name}</span> and remove their data from our servers.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            className="bg-destructive hover:bg-destructive/90"
                                                            onClick={() => handleDeleteUser(user.id)}
                                                        >
                                                            Yes, delete user
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        )
                    })
                ) : (
                    <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                            No users have signed up yet.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">User Management</h1>
            <p className="text-muted-foreground">Review, verify, and manage all user accounts on the platform.</p>
        </div>
        <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add User
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>
                        Create a new user account manually. An email with login details would typically be sent.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddUser}>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">Name</Label>
                            <Input id="name" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} className="col-span-3" placeholder="John Doe" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="email" className="text-right">Email</Label>
                            <Input id="email" type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} className="col-span-3" placeholder="user@example.com" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="password" className="text-right">Password</Label>
                            <Input id="password" type="password" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} className="col-span-3" placeholder="Create a temporary password" />
                        </div>
                         <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="role" className="text-right">Role</Label>
                             <Select value={newUserRole} onValueChange={(value) => setNewUserRole(value as UserRole)}>
                                <SelectTrigger className="col-span-3">
                                    <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="buyer">Buyer</SelectItem>
                                    <SelectItem value="seller">Seller</SelectItem>
                                    <SelectItem value="affiliate">Affiliate</SelectItem>
                                    <SelectItem value="shylock">Shylock (Lender)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">Create User</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6">
                    <TabsList>
                        <TabsTrigger value="all">All Users</TabsTrigger>
                        <TabsTrigger value="pending_kyc">
                            Pending KYC
                            {pendingKyc.length > 0 && 
                                <Badge className="ml-2 bg-primary/20 text-primary">{pendingKyc.length}</Badge>
                            }
                        </TabsTrigger>
                         <TabsTrigger value="pending_business_kyc">
                            Business KYC
                            {pendingBusinessKyc.length > 0 && 
                                <Badge className="ml-2 bg-primary/20 text-primary">{pendingBusinessKyc.length}</Badge>
                            }
                        </TabsTrigger>
                    </TabsList>
                    <div className="w-full md:w-auto md:max-w-sm">
                        <Input 
                            placeholder="Search by name, email, or role..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <TabsContent value="all" className="mt-0">
                    <UserTable users={filteredUsers} />
                </TabsContent>
                <TabsContent value="pending_kyc" className="mt-0">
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
                            {pendingKyc.length > 0 ? (
                            pendingKyc.map((user) => (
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
                <TabsContent value="pending_business_kyc" className="mt-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Business Name</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Details</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pendingBusinessKyc.length > 0 ? (
                            pendingBusinessKyc.map((user) => (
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
                                <TableCell>{user.kyc?.businessName}</TableCell>
                                <TableCell>{user.kyc?.businessLocation}</TableCell>
                                <TableCell className="max-w-xs truncate">{user.kyc?.businessDetails}</TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-green-50 hover:bg-green-100 text-green-600" onClick={() => handleBusinessKycAction(user.id, 'verified')}>
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-red-50 hover:bg-red-100 text-red-600" onClick={() => handleBusinessKycAction(user.id, 'rejected')}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                                </TableRow>
                            ))
                            ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                No pending business verifications.
                                </TableCell>
                            </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
