
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { HandCoins, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import type { UserLoan } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format, isPast } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export default function LoansPage() {
    const { user, updateUser } = useAuth();
    const { toast } = useToast();

    const myLoans = user?.loans || [];
    const LOAN_INTEREST_RATE = 0.10;

    const handleRepayLoan = (loanToRepay: UserLoan) => {
        if (!user) return;
        
        const repaymentAmount = loanToRepay.amount * (1 + LOAN_INTEREST_RATE);

        if ((user.walletBalance || 0) < repaymentAmount) {
            toast({
                title: 'Insufficient Funds',
                description: `You need at least KES ${repaymentAmount.toLocaleString()} in your wallet to repay this loan.`,
                variant: 'destructive',
            });
            return;
        }

        const newBalance = (user.walletBalance || 0) - repaymentAmount;
        const updatedLoans = myLoans.map(loan => 
            loan.orderId === loanToRepay.orderId 
            ? { ...loan, status: 'paid' as const, repaymentDate: new Date().toISOString() } 
            : loan
        );

        updateUser({ 
            walletBalance: newBalance,
            loans: updatedLoans
        });

        toast({
            title: 'Loan Repaid!',
            description: `You have successfully repaid the loan for order #${loanToRepay.orderId}.`,
        });
    };

    if (myLoans.length === 0) {
        return (
            <div className="text-center py-16">
                <HandCoins className="mx-auto h-24 w-24 text-muted-foreground" />
                <h1 className="mt-4 text-3xl font-bold font-headline">No Loans Found</h1>
                <p className="mt-2 text-muted-foreground">You have not taken any loans. You can apply for a loan at checkout.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Loans</h1>
            <div className="space-y-6">
                {myLoans.map((loan) => {
                    const isPaid = loan.status === 'paid';
                    const isOverdue = !isPaid && isPast(new Date(loan.dueDate));
                    const repaymentAmount = loan.amount * (1 + LOAN_INTEREST_RATE);

                    return (
                        <Card key={loan.orderId}>
                            <CardHeader>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <CardTitle className="font-headline">Loan for Order #{loan.orderId}</CardTitle>
                                        <CardDescription>
                                            {isPaid 
                                                ? `Paid on ${format(new Date(loan.repaymentDate!), 'PPP')}` 
                                                : `Due by ${format(new Date(loan.dueDate), 'PPP')}`
                                            }
                                        </CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isPaid ? (
                                            <Badge className="bg-green-100 text-green-800"><CheckCircle className="mr-2 h-4 w-4" />Paid</Badge>
                                        ) : isOverdue ? (
                                            <Badge variant="destructive"><Clock className="mr-2 h-4 w-4" />Overdue</Badge>
                                        ) : (
                                            <Badge variant="secondary"><Clock className="mr-2 h-4 w-4" />Unpaid</Badge>
                                        )}
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center md:text-left">
                                     <div>
                                        <p className="text-sm text-muted-foreground">Principal</p>
                                        <p className="font-semibold">KES {loan.amount.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Interest (10%)</p>
                                        <p className="font-semibold">KES {(loan.amount * LOAN_INTEREST_RATE).toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Repayment</p>
                                        <p className="font-bold text-lg">KES {repaymentAmount.toLocaleString()}</p>
                                    </div>
                                </div>
                            </CardContent>
                             {!isPaid && (
                                <CardFooter className="flex justify-end bg-muted/50 p-4">
                                    <Button onClick={() => handleRepayLoan(loan)}>Pay KES {repaymentAmount.toLocaleString()}</Button>
                                </CardFooter>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
