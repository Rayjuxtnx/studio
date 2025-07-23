
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import type { LoanRequest, User as AppUser, Order, UserLoan } from '@/lib/types';
import { addDays, formatDistanceToNow, differenceInMonths } from 'date-fns';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

type BorrowerFactSheet = {
    userId: string;
    userName: string;
    kycStatus: string;
    timeOnPlatform: number;
    orderCount: number;
    paidLoanCount: number;
    totalLoanCount: number;
};


export default function BorrowerRequestsPage() {
    const { toast } = useToast();
    const { user: lenderUser, updateUser: updateLender } = useAuth();
    const [requests, setRequests] = React.useState<LoanRequest[]>([]);
    const [selectedRequest, setSelectedRequest] = React.useState<LoanRequest | null>(null);
    const [factSheet, setFactSheet] = React.useState<BorrowerFactSheet | null>(null);
    const [isAssessing, setIsAssessing] = React.useState(false);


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
                
                const lender = allUsers[lenderIndex];
                const borrower = allUsers[borrowerIndex];

                if ((lender.walletBalance || 0) < request.requestedAmount) {
                    toast({ title: "Insufficient Funds", description: "Your lending wallet balance is too low to approve this loan.", variant: 'destructive' });
                    return;
                }

                const lenderPackage = lender.lendingPackages?.find(p => p.id === request.packageId);
                if (!lenderPackage) {
                    toast({ title: "Error", description: "Lending package not found.", variant: 'destructive' });
                    return;
                }

                // Update balances
                const updatedLender = { ...lender, walletBalance: (lender.walletBalance || 0) - request.requestedAmount };
                
                // Add loan record to borrower
                const newLoan: UserLoan = {
                    orderId: `loan_${request.id}`,
                    lenderId: lenderUser.id,
                    borrowerId: borrower.id,
                    amount: request.requestedAmount,
                    interestRate: lenderPackage.interestRate,
                    dueDate: addDays(new Date(), request.repaymentPeriodDays).toISOString(),
                    status: 'unpaid',
                };
                
                const updatedBorrower = {
                     ...borrower,
                     walletBalance: (borrower.walletBalance || 0) + request.requestedAmount,
                     loans: [...(borrower.loans || []), newLoan]
                };
                
                // Update lender's state in the Auth context
                updateLender({ walletBalance: updatedLender.walletBalance });

                // Update the master user list with both updated users
                allUsers[lenderIndex] = updatedLender;
                allUsers[borrowerIndex] = updatedBorrower;
                localStorage.setItem('users', JSON.stringify(allUsers));
                window.dispatchEvent(new StorageEvent('storage', {key: 'users'}));
            }

            const allRequests: LoanRequest[] = JSON.parse(localStorage.getItem('loan_requests') || '[]');
            const updatedRequests = allRequests.map(r => 
                r.id === request.id ? { ...r, status: action === 'Approved' ? 'approved' : 'rejected' } : r
            );
            localStorage.setItem('loan_requests', JSON.stringify(updatedRequests));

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
    
    const handleViewDetails = (request: LoanRequest) => {
        setSelectedRequest(request);
        setIsAssessing(true);
        setFactSheet(null);
        
        try {
            const allUsers: AppUser[] = JSON.parse(localStorage.getItem('users') || '[]');
            const borrower = allUsers.find(u => u.id === request.borrowerId);
            if (!borrower) {
                toast({ title: 'User not found.', variant: 'destructive' });
                return;
            }

            const allOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
            const userOrders = allOrders.filter((o: any) => o.buyerId === borrower.id);

            const paidLoanCount = borrower.loans?.filter(l => l.status === 'paid').length || 0;
            const totalLoanCount = borrower.loans?.length || 0;
            
            const timeOnPlatform = differenceInMonths(new Date(), new Date(borrower.createdAt || Date.now()));
            const kycStatus = borrower.kyc?.status || 'unverified';

            setFactSheet({
                userId: borrower.id,
                userName: borrower.name,
                kycStatus,
                timeOnPlatform,
                orderCount: userOrders.length,
                paidLoanCount,
                totalLoanCount
            });

        } catch (error) {
             toast({ title: 'Data Error', description: 'Could not load borrower details.', variant: 'destructive' });
        } finally {
            setIsAssessing(false);
        }
    }

  return (
    <>
    <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle className="font-headline">Borrower Fact Sheet</DialogTitle>
                <DialogDescription>
                    Real-time data for {selectedRequest?.borrowerName} ({selectedRequest?.borrowerId}).
                </DialogDescription>
            </DialogHeader>
            {isAssessing ? (
                 <div className="flex justify-center items-center h-48">
                    <LoadingSpinner className="h-8 w-8 text-primary" />
                </div>
            ) : factSheet && (
                <div className="space-y-4 py-4">
                    <div className="space-y-2 text-sm p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">Platform History</h4>
                         <div className="flex justify-between"><span>KYC Status:</span> <Badge variant={factSheet.kycStatus === 'verified' ? 'default' : 'secondary'} className="capitalize">{factSheet.kycStatus}</Badge></div>
                         <div className="flex justify-between"><span>On Platform For:</span> <span className="font-medium">{factSheet.timeOnPlatform} months</span></div>
                         <div className="flex justify-between"><span>Completed Orders:</span> <span className="font-medium">{factSheet.orderCount}</span></div>
                         <div className="flex justify-between"><span>Loan History:</span> <span className="font-medium">{factSheet.paidLoanCount} / {factSheet.totalLoanCount} paid</span></div>
                    </div>
                </div>
            )}
        </DialogContent>
    </Dialog>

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
                                    <Button variant="outline" size="sm" onClick={() => handleViewDetails(req)}>
                                        Details
                                    </Button>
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
    </>
  );
}
