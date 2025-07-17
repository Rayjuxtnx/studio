
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Shield, MoreHorizontal, ShieldCheck, ShieldOff, Search, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const mockAlliances = [
  {
    id: 'alliance_1',
    name: 'Nairobi Art Collective',
    image: 'https://placehold.co/100x100.png',
    members: 12,
    founderName: 'Adjoa Creations',
    founderId: 'user_2',
    status: 'Active'
  },
  {
    id: 'alliance_2',
    name: 'East African Leather Artisans',
    image: 'https://placehold.co/100x100.png',
    members: 25,
    founderName: 'Marrakech Souk',
    founderId: 'user_6',
    status: 'Active'
  },
   {
    id: 'alliance_3',
    name: 'Ghanaian Weavers Guild',
    image: 'https://placehold.co/100x100.png',
    members: 42,
    founderName: 'Adjoa Creations',
    founderId: 'user_2',
    status: 'Pending Approval'
  },
];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  'Active': 'default',
  'Pending Approval': 'secondary',
  'Disabled': 'destructive',
};

export default function AdminAlliancesPage() {
    const { toast } = useToast();
    const [alliances, setAlliances] = React.useState(mockAlliances);
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = (allianceId: string, action: string) => {
        const alliance = alliances.find(a => a.id === allianceId);
        if (alliance) {
            toast({
                title: `Alliance ${action}`,
                description: `Alliance "${alliance.name}" has been ${action.toLowerCase()}.`,
            });
        }
    };
    
    const filteredAlliances = alliances.filter(a => 
        a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.founderName.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Alliance Management</h1>
            <p className="text-muted-foreground">Oversee and manage all seller collaborations and alliances.</p>
        </div>
         <div className="w-full md:w-auto md:max-w-sm">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search by alliance name or founder..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alliance</TableHead>
                <TableHead>Founder</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlliances.length > 0 ? (
                filteredAlliances.map((alliance) => (
                  <TableRow key={alliance.id}>
                    <TableCell className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={alliance.image} />
                            <AvatarFallback>{alliance.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{alliance.name}</span>
                    </TableCell>
                    <TableCell>{alliance.founderName}</TableCell>
                    <TableCell>{alliance.members}</TableCell>
                    <TableCell>
                        <Badge variant={statusVariantMap[alliance.status] || 'default'}>{alliance.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => handleAction(alliance.id, 'Approved')}>
                                <ShieldCheck className="mr-2 h-4 w-4" /> Approve Alliance
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleAction(alliance.id, 'Disabled')}>
                                <ShieldOff className="mr-2 h-4 w-4" /> Disable Alliance
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                             <Dialog>
                                <DialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <Users className="mr-2 h-4 w-4" /> Manage Members
                                    </DropdownMenuItem>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                    <DialogTitle>Manage Members for {alliance.name}</DialogTitle>
                                    <DialogDescription>
                                        View and manage the members of this alliance.
                                    </DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <p className="text-sm text-muted-foreground">Member management is coming soon.</p>
                                    </div>
                                </DialogContent>
                            </Dialog>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => handleAction(alliance.id, 'Deleted')}>
                                <Trash2 className="mr-2 h-4 w-4" /> Delete Alliance
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No alliances match your search criteria.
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
