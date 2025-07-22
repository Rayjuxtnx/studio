
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X, MoreHorizontal, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const mockRequests: any[] = [];

export default function BorrowerRequestsPage() {
    const { toast } = useToast();

    const handleAction = (requestId: string, action: 'Approved' | 'Declined') => {
        toast({
            title: `Request ${action}`,
            description: `The loan request has been ${action.toLowerCase()}.`,
        });
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Borrower Requests</h1>
      <Card>
        <CardHeader>
            <CardTitle>Pending Loan Requests</CardTitle>
            <CardDescription>Review and take action on loan applications from users.</CardDescription>
        </CardHeader>
        <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Borrower</TableHead>
                    <TableHead>Amount Requested</TableHead>
                    <TableHead>Credit Score</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockRequests.length > 0 ? (
                        mockRequests.map((req) => (
                        <TableRow key={req.id}>
                            <TableCell className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={req.borrower.image} />
                                    <AvatarFallback>{req.borrower.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{req.borrower.name}</span>
                            </TableCell>
                            <TableCell>KES {req.amount.toLocaleString()}</TableCell>
                            <TableCell>{req.creditScore}</TableCell>
                            <TableCell>{req.date}</TableCell>
                            <TableCell className="text-right">
                               <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => handleAction(req.id, 'Approved')}>
                                            <Check className="mr-2 h-4 w-4" /> Approve
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive" onClick={() => handleAction(req.id, 'Declined')}>
                                            <X className="mr-2 h-4 w-4" /> Decline
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                        ))
                    ) : (
                        <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <User className="h-10 w-10 text-muted-foreground" />
                                <p className="font-semibold">No pending requests</p>
                                <p className="text-sm text-muted-foreground">New loan requests from borrowers will appear here.</p>
                            </div>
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
