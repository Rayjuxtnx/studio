
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { mockRepayments } from '@/lib/placeholder-data';


export default function RepaymentTrackingPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Repayment Tracking</h1>
       <Card>
        <CardHeader>
            <CardTitle>Upcoming & Overdue Repayments</CardTitle>
            <CardDescription>Monitor the status of all active loan repayments.</CardDescription>
        </CardHeader>
        <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Borrower</TableHead>
                        <TableHead>Amount Due</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[200px]">Progress</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockRepayments.length > 0 ? (
                        mockRepayments.map((item) => (
                        <TableRow key={item.id}>
                            <TableCell>{item.borrower}</TableCell>
                            <TableCell>KES {item.due.toLocaleString()}</TableCell>
                            <TableCell>{item.dueDate}</TableCell>
                            <TableCell>
                                <Badge variant={item.isOverdue ? "destructive" : "secondary"}>
                                    {item.isOverdue ? <AlertTriangle className="mr-2 h-4 w-4" /> : <Clock className="mr-2 h-4 w-4" />}
                                    {item.isOverdue ? 'Overdue' : 'Pending'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Progress value={item.progress} className={item.progress === 100 ? "bg-green-500" : ""} />
                            </TableCell>
                        </TableRow>
                        ))
                    ) : (
                         <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                <div className="flex flex-col items-center gap-2">
                                    <CheckCircle className="h-10 w-10 text-muted-foreground" />
                                    <p className="font-semibold">All clear!</p>
                                    <p className="text-sm text-muted-foreground">No pending or overdue repayments at this time.</p>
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
