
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

const mockLoans: any[] = [];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  'Paid': 'default',
  'Unpaid': 'outline',
  'Overdue': 'destructive',
};

export default function ApprovedLoansPage() {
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
                        <TableHead>Loan ID</TableHead>
                        <TableHead>Borrower</TableHead>
                        <TableHead>Principal</TableHead>
                        <TableHead>Total Repayable</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                 <TableBody>
                    {mockLoans.length > 0 ? (
                        mockLoans.map((loan) => (
                        <TableRow key={loan.id}>
                            <TableCell className="font-mono">{loan.id}</TableCell>
                            <TableCell>{loan.borrower}</TableCell>
                            <TableCell>KES {loan.principal.toLocaleString()}</TableCell>
                            <TableCell>KES {loan.repayable.toLocaleString()}</TableCell>
                            <TableCell>{loan.dueDate}</TableCell>
                            <TableCell>
                                <Badge variant={statusVariantMap[loan.status]}>{loan.status}</Badge>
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
                                        <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                        ))
                    ) : (
                        <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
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
