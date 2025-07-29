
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
import { createClient } from '@/lib/supabase/client';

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
    const supabase = createClient();


    const loadRequests = React.useCallback(async () => {
        if (!lenderUser) return;
        try {
            const { data, error } = await supabase
                .from('loan_requests')
                .select('*')
                .eq('lender_id', lenderUser.id)
                .eq('status', 'pending');
            
            if (error) throw error;
            setRequests(data as LoanRequest[]);

        } catch (error) {
            console.error('Failed to load loan requests', error);
        }
    }, [lenderUser, supabase]);

    React.useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handleAction = async (request: LoanRequest, action: 'Approved' | 'Declined') => {
        if (!lenderUser) return;

        try {
            if (action === 'Approved') {
                const { error: rpcError } = await supabase
                    .rpc('approve_loan', {
                        request_id: request.id,
                        p_lender_id: lenderUser.id,
                        p_borrower_id: request.borrowerId,
                        p_package_id: request.packageId,
                        p_amount: request.requestedAmount,
                        p_repayment_days: request.repaymentPeriodDays
                    });

                if (rpcError) {
                    throw new Error(rpcError.message);
                }

                // Optimistically update lender's balance in the UI
                updateLender({ wallet_balance: (lenderUser.wallet_balance || 0) - request.requestedAmount });
            } else { // Declined
                 const { error } = await supabase
                    .from('loan_requests')
                    .update({ status: 'rejected' })
                    .eq('id', request.id);
                 if (error) throw error;
            }

            setRequests(prev => prev.filter(r => r.id !== request.id));
            toast({
                title: `Request ${action}`,
                description: `The loan request has been ${action.toLowerCase()}.`,
            });
            
        } catch (error: any) {
            toast({ title: "Error", description: error.message || "An error occurred.", variant: 'destructive' });
            console.error(error);
        }
    };
    
    const handleViewDetails = async (request: LoanRequest) => {
        setSelectedRequest(request);
        setIsAssessing(true);
        setFactSheet(null);
        
        try {
            const { data: borrower, error: borrowerError } = await supabase
                .from('users')
                .select('*')
                .eq('id', request.borrowerId)
                .single();

            if (borrowerError || !borrower) {
                toast({ title: 'User not found.', variant: 'destructive' });
                setIsAssessing(false);
                return;
            }

            const { count: orderCount, error: orderError } = await supabase
                .from('orders')
                .select('*', { count: 'exact', head: true })
                .eq('buyer_id', borrower.id);

            if (orderError) throw orderError;

            const paidLoanCount = borrower.loans?.filter(l => l.status === 'paid').length || 0;
            const totalLoanCount = borrower.loans?.length || 0;
            
            const timeOnPlatform = differenceInMonths(new Date(), new Date(borrower.created_at || Date.now()));
            const kycStatus = borrower.kyc?.status || 'unverified';

            setFactSheet({
                userId: borrower.id,
                userName: borrower.name,
                kycStatus,
                timeOnPlatform,
                orderCount: orderCount || 0,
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
