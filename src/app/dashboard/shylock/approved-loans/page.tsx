
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileCheck2, MoreHorizontal } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import type { User as AppUser, UserLoan } from '@/lib/types';
import { format, isPast } from 'date-fns';

type ApprovedLoanView = UserLoan & {
    borrowerName: string;
    borrowerId: string;
    interest: number;
}

export default function ApprovedLoansPage() {
    const { user: lenderUser } = useAuth();
    const [approvedLoans, setApprovedLoans] = React.useState<ApprovedLoanView[]>([]);

    const loadLoans = React.useCallback(() => {
        if (!lenderUser) return;
        try {
            const allUsers: AppUser[] = JSON.parse(localStorage.getItem('users') || '[]');
            const borrowers = allUsers.filter(u => u.loans && u.loans.some(l => l.lenderId === lenderUser.id));

            const loansToDisplay: ApprovedLoanView[] = borrowers.flatMap(borrower =>
                borrower.loans
                    ? borrower.loans
                        .filter(loan => loan.lenderId === lenderUser.id)
                        .map(loan => ({
                            ...loan,
                            borrowerId: borrower.id,
                            borrowerName: borrower.name,
                            interest: loan.amount * 0.1, // Assuming 10% interest for display
                        }))
                    : []
            );

            setApprovedLoans(loansToDisplay.sort((a,b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()));

        } catch (error) {
            console.error('Failed to load approved loans', error);
        }
    }, [lenderUser]);
    
     React.useEffect(() => {
        loadLoans();
        
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'users') {
                loadLoans();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [loadLoans]);


const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  'paid': 'default',
  'unpaid': 'outline',
};

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Approved Loans</h1>
       <Card>
          <CardHeader>
            <CardTitle>Loan History</CardTitle>
            <CardDescription>A record of all loans you have approved and their status.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Borrower</TableHead>
                        <TableHead>Principal</TableHead>
                        <TableHead>Total Repayable</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                 <TableBody>
                    {approvedLoans.length > 0 ? (
                        approvedLoans.map((loan) => {
                            const isOverdue = loan.status === 'unpaid' && isPast(new Date(loan.dueDate));
                            const repayable = loan.amount + loan.interest;

                            return (
                                <TableRow key={loan.orderId}>
                                    <TableCell>{loan.borrowerName}</TableCell>
                                    <TableCell>KES {loan.amount.toLocaleString()}</TableCell>
                                    <TableCell>KES {repayable.toLocaleString()}</TableCell>
                                    <TableCell>{format(new Date(loan.dueDate), 'PPP')}</TableCell>
                                    <TableCell>
                                        <Badge variant={isOverdue ? 'destructive' : statusVariantMap[loan.status]}>
                                            {isOverdue ? 'Overdue' : loan.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                    <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                                <DropdownMenuItem disabled={loan.status === 'paid'}>Send Reminder</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )
                        })
                    ) : (
                        <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            <div className="flex flex-col items-center gap-2">
                                <FileCheck2 className="h-10 w-10 text-muted-foreground" />
                                <p className="font-semibold">No approved loans</p>
                                <p className="text-sm text-muted-foreground">Once you approve a loan, it will appear here.</p>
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
