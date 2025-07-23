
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
import { useAuth } from '@/hooks/use-auth';
import type { LoanRequest, User as AppUser, UserLoan } from '@/lib/types';
import { addDays, formatDistanceToNow } from 'date-fns';


export default function BorrowerRequestsPage() {
    const { toast } = useToast();
    const { user: lenderUser, updateUser: updateLender } = useAuth();
    const [requests, setRequests] = React.useState<LoanRequest[]>([]);

    const loadRequests = React.useCallback(() => {
        if (!lenderUser) return;
        try {
            const allRequests: LoanRequest[] = JSON.parse(localStorage.getItem('loan_requests') || '[]');
            const myRequests = allRequests.filter(req => req.lenderId === lenderUser.id && req.status === 'pending');
            setRequests(myRequests);
        } catch (error) {
            console.error('Failed to load loan requests', error);
        }
    }, [lenderUser]);

    React.useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handleAction = (request: LoanRequest, action: 'Approved' | 'Declined') => {
        if (!lenderUser) return;

        try {
            const allUsers: AppUser[] = JSON.parse(localStorage.getItem('users') || '[]');
            
            if (action === 'Approved') {
                const lenderIndex = allUsers.findIndex(u => u.id === lenderUser.id);
                const borrowerIndex = allUsers.findIndex(u => u.id === request.borrowerId);

                if (lenderIndex === -1 || borrowerIndex === -1) {
                    toast({ title: "Error", description: "Lender or borrower not found.", variant: 'destructive' });
                    return;
                }
                
                let lender = allUsers[lenderIndex];
                let borrower = allUsers[borrowerIndex];

                if ((lender.walletBalance || 0) < request.requestedAmount) {
                    toast({ title: "Insufficient Funds", description: "Your lending wallet balance is too low to approve this loan.", variant: 'destructive' });
                    return;
                }

                // Update balances
                lender = { ...lender, walletBalance: (lender.walletBalance || 0) - request.requestedAmount };
                borrower = { ...borrower, walletBalance: (borrower.walletBalance || 0) + request.requestedAmount };
                
                // Add loan record to borrower
                const newLoan: UserLoan = {
                    orderId: `loan_${request.id}`, // Unique ID for the loan itself
                    amount: request.requestedAmount,
                    dueDate: addDays(new Date(), request.repaymentPeriodDays).toISOString(), // Use package's repayment period
                    status: 'unpaid',
                };
                borrower.loans = [...(borrower.loans || []), newLoan];
                
                // Update lender's state in the Auth context
                updateLender({ walletBalance: lender.walletBalance });

                // Update the master user list in storage
                allUsers[lenderIndex] = lender;
                allUsers[borrowerIndex] = borrower;
                
                localStorage.setItem('users', JSON.stringify(allUsers));
                // Manually trigger storage event for other tabs
                window.dispatchEvent(new StorageEvent('storage', {key: 'users'}));
            }

            // Update request status in all cases
            const allRequests: LoanRequest[] = JSON.parse(localStorage.getItem('loan_requests') || '[]');
            const updatedRequests = allRequests.map(r => 
                r.id === request.id ? { ...r, status: action === 'Approved' ? 'approved' : 'rejected' } : r
            );
            localStorage.setItem('loan_requests', JSON.stringify(updatedRequests));

            // Update local state to remove from UI
            setRequests(prev => prev.filter(r => r.id !== request.id));

            toast({
                title: `Request ${action}`,
                description: `The loan request has been ${action.toLowerCase()}.`,
            });
            
        } catch (error) {
            toast({ title: "Error", description: "An error occurred while processing the request.", variant: 'destructive' });
            console.error(error);
        }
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
                    <TableHead>Package</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.length > 0 ? (
                        requests.map((req) => (
                        <TableRow key={req.id}>
                            <TableCell className="flex items-center gap-3">
                                <Avatar>
                                    <AvatarImage src={req.borrowerImage} />
                                    <AvatarFallback>{req.borrowerName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span className="font-medium">{req.borrowerName}</span>
                            </TableCell>
                            <TableCell>KES {req.requestedAmount.toLocaleString()}</TableCell>
                            <TableCell>{req.packageName}</TableCell>
                            <TableCell>{formatDistanceToNow(new Date(req.createdAt))} ago</TableCell>
                            <TableCell className="text-right">
                               <div className="flex gap-2 justify-end">
                                    <Button variant="outline" size="sm" className="bg-green-50 hover:bg-green-100 text-green-600" onClick={() => handleAction(req, 'Approved')}>
                                        <Check className="mr-2 h-4 w-4" /> Approve
                                    </Button>
                                    <Button variant="outline" size="sm" className="bg-red-50 hover:bg-red-100 text-red-600" onClick={() => handleAction(req, 'Declined')}>
                                        <X className="mr-2 h-4 w-4" /> Decline
                                    </Button>
                                </div>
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
