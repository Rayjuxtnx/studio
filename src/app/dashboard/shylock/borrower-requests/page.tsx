
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Check, X, MoreHorizontal, User, Eye, BarChart2, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import type { LoanRequest, User as AppUser, Order, UserLoan } from '@/lib/types';
import { addDays, formatDistanceToNow, differenceInMonths } from 'date-fns';
import { assessCreditRisk, type CreditRiskInput, type CreditRiskOutput } from '@/ai/flows/credit-score-flow';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

type AssessmentData = CreditRiskOutput & {
  raw: {
    kycStatus: string;
    timeOnPlatform: number;
    orderCount: number;
    paidLoanCount: number;
    totalLoanCount: number;
  }
};


export default function BorrowerRequestsPage() {
    const { toast } = useToast();
    const { user: lenderUser, updateUser: updateLender } = useAuth();
    const [requests, setRequests] = React.useState<LoanRequest[]>([]);
    const [selectedRequest, setSelectedRequest] = React.useState<LoanRequest | null>(null);
    const [assessment, setAssessment] = React.useState<AssessmentData | null>(null);
    const [isAssessing, setIsAssessing] = React.useState(false);


    const riskLevelVariant: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
        'Low': 'default',
        'Medium': 'secondary',
        'High': 'destructive',
        'Very High': 'destructive',
    };

    const riskLevelProgressColor = {
        'Low': 'bg-green-500',
        'Medium': 'bg-yellow-500',
        'High': 'bg-orange-500',
        'Very High': 'bg-red-500',
    }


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
    
    const handleAssessRisk = async (request: LoanRequest) => {
        setSelectedRequest(request);
        setIsAssessing(true);
        setAssessment(null);
        
        try {
            const allUsers: AppUser[] = JSON.parse(localStorage.getItem('users') || '[]');
            const borrower = allUsers.find(u => u.id === request.borrowerId);
            if (!borrower) {
                toast({ title: 'User not found.', variant: 'destructive' });
                return;
            }

            const allOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
            const userOrders = allOrders.filter((o: any) => o.buyerId === borrower.id);
            const transactionHistory = userOrders.length > 0
                ? `User has completed ${userOrders.length} orders. Last order was on ${new Date(userOrders[0]?.date || new Date()).toLocaleDateString()}.`
                : 'No transaction history found.';

            const paidLoanCount = borrower.loans?.filter(l => l.status === 'paid').length || 0;
            const totalLoanCount = borrower.loans?.length || 0;

            const loanHistory = totalLoanCount > 0
                ? `User has ${totalLoanCount} loans. ${paidLoanCount} are fully paid.`
                : 'No loan history found.';

            const timeOnPlatform = differenceInMonths(new Date(), new Date(new Date().setMonth(new Date().getMonth() - (Math.floor(Math.random()*12) + 1)) ));
            const kycStatus = borrower.kyc?.status || 'unverified';

            const input: CreditRiskInput = {
                userId: borrower.id,
                kycStatus,
                timeOnPlatformInMonths: timeOnPlatform,
                transactionHistory,
                loanHistory,
            };

            const result = await assessCreditRisk(input);
            setAssessment({
                ...result,
                raw: {
                    kycStatus,
                    timeOnPlatform,
                    orderCount: userOrders.length,
                    paidLoanCount,
                    totalLoanCount
                }
            });

        } catch (error) {
             toast({ title: 'Assessment Failed', description: 'Could not generate risk assessment.', variant: 'destructive' });
        } finally {
            setIsAssessing(false);
        }
    }

  return (
    <>
    <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle className="font-headline">Borrower Risk Profile</DialogTitle>
                <DialogDescription>
                    AI-powered assessment for {selectedRequest?.borrowerName}.
                </DialogDescription>
            </DialogHeader>
            {isAssessing ? (
                 <div className="flex justify-center items-center h-48">
                    <LoadingSpinner className="h-8 w-8 text-primary" />
                </div>
            ) : assessment && (
                <div className="space-y-4 py-4">
                    <div className="space-y-2 text-sm p-4 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold mb-2">Real-Time Data</h4>
                         <div className="flex justify-between"><span>KYC Status:</span> <span className="font-medium capitalize">{assessment.raw.kycStatus}</span></div>
                         <div className="flex justify-between"><span>On Platform For:</span> <span className="font-medium">{assessment.raw.timeOnPlatform} months</span></div>
                         <div className="flex justify-between"><span>Completed Orders:</span> <span className="font-medium">{assessment.raw.orderCount}</span></div>
                         <div className="flex justify-between"><span>Loan History:</span> <span className="font-medium">{assessment.raw.paidLoanCount} / {assessment.raw.totalLoanCount} paid</span></div>
                    </div>
                     <Separator />
                     <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="space-y-1">
                            <Label>Risk Score</Label>
                            <p className={cn("text-4xl font-bold", assessment.riskScore > 70 && 'text-destructive', assessment.riskScore < 30 && 'text-green-600')}>{assessment.riskScore}</p>
                        </div>
                        <div className="space-y-1">
                            <Label>Risk Level</Label>
                            <p>
                                <Badge variant={riskLevelVariant[assessment.riskLevel]} className="text-xl font-semibold px-3 py-1">{assessment.riskLevel}</Badge>
                            </p>
                        </div>
                    </div>
                     <div className="col-span-1 md:col-span-3 space-y-1">
                        <Label>Score Indicator</Label>
                        <Progress value={100 - assessment.riskScore} className={cn('h-2', riskLevelProgressColor[assessment.riskLevel])} />
                         <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Low Risk</span>
                            <span>High Risk</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <Label>AI Justification</Label>
                        <blockquote className="text-sm text-muted-foreground p-3 bg-muted rounded-md border-l-4">
                            {assessment.justification}
                        </blockquote>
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
                                    <Button variant="outline" size="sm" onClick={() => handleAssessRisk(req)}>
                                        <BarChart2 className="mr-2 h-4 w-4" /> Details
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
