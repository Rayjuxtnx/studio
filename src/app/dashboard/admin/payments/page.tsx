
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Search, Landmark, DollarSign, Clock, CheckCircle, ArrowUpFromLine, ArrowDownToLine, ShoppingCart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const mockTransactions = [
  {
    id: 'txn_1',
    userName: 'Adjoa Creations',
    userId: 'user_2',
    type: 'Top-up',
    method: 'M-Pesa',
    amount: 5000,
    status: 'Completed',
    date: '2024-08-05T10:00:00Z',
  },
  {
    id: 'txn_2',
    userName: 'Yirgacheffe Gold',
    userId: 'user_3',
    type: 'Withdrawal',
    method: 'PayPal',
    amount: -15000,
    status: 'Pending',
    date: '2024-08-05T09:30:00Z',
  },
   {
    id: 'txn_3',
    userName: 'Marrakech Souk',
    userId: 'user_6',
    type: 'Purchase',
    method: 'VirtualPay',
    amount: -3500,
    status: 'Completed',
    date: '2024-08-04T15:10:00Z',
  },
  {
    id: 'txn_4',
    userName: 'Amina Diallo',
    userId: 'user_4',
    type: 'Withdrawal',
    method: 'Bank Transfer',
    amount: -25000,
    status: 'Pending',
    date: '2024-08-04T11:00:00Z',
  },
];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  Completed: 'default',
  Pending: 'secondary',
  Failed: 'destructive',
};

const typeIconMap: { [key: string]: React.ElementType } = {
  'Top-up': ArrowUpFromLine,
  'Withdrawal': ArrowDownToLine,
  'Purchase': ShoppingCart,
};

export default function AdminPaymentsPage() {
    const { toast } = useToast();
    const [transactions, setTransactions] = React.useState(mockTransactions);
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = (transactionId: string, action: 'Approved' | 'Declined') => {
        const transaction = transactions.find(t => t.id === transactionId);
        if (transaction) {
            toast({
                title: `Withdrawal ${action}`,
                description: `Withdrawal for "${transaction.userName}" has been ${action.toLowerCase()}.`,
            });
            // In a real app, you'd update the transaction status
            if (action === 'Approved') {
                setTransactions(transactions.map(t => t.id === transactionId ? {...t, status: 'Completed'} : t));
            } else {
                // Return funds to user's wallet and mark as failed
                 setTransactions(transactions.map(t => t.id === transactionId ? {...t, status: 'Failed'} : t));
            }
        }
    };
    
    const filteredTransactions = transactions.filter(t => 
        t.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Payments & Wallets</h1>
            <p className="text-muted-foreground">Monitor and manage all financial transactions on the platform.</p>
        </div>
      </div>

       <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Platform Volume</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES 1,250,000</div>
                    <p className="text-xs text-muted-foreground">+5.2% from last month</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Withdrawals</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES 40,000</div>
                    <p className="text-xs text-muted-foreground">2 pending requests</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Successful Payouts</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES 870,500</div>
                    <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Open Disputes</CardTitle>
                    <Landmark className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">3</div>
                    <p className="text-xs text-muted-foreground">Requires admin attention</p>
                </CardContent>
            </Card>
        </div>

      <Card>
        <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>A log of all financial activities across the platform.</CardDescription>
             <div className="pt-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by user name, ID, or type..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => {
                    const TypeIcon = typeIconMap[transaction.type] || DollarSign;
                    return (
                        <TableRow key={transaction.id}>
                            <TableCell>
                                <div className="font-medium">{transaction.userName}</div>
                                <div className="text-xs text-muted-foreground">{transaction.userId}</div>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <TypeIcon className="h-4 w-4" />
                                    {transaction.type}
                                </div>
                            </TableCell>
                            <TableCell className={`font-semibold ${transaction.amount < 0 ? 'text-destructive' : 'text-green-600'}`}>
                                KES {Math.abs(transaction.amount).toLocaleString()}
                            </TableCell>
                            <TableCell>{transaction.method}</TableCell>
                            <TableCell>
                                <Badge variant={statusVariantMap[transaction.status] || 'default'}>{transaction.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                               {transaction.status === 'Pending' ? (
                                <div className="flex gap-2 justify-end">
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-green-50 hover:bg-green-100 text-green-600" onClick={() => handleAction(transaction.id, 'Approved')}>
                                        <Check className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="icon" className="h-8 w-8 bg-red-50 hover:bg-red-100 text-red-600" onClick={() => handleAction(transaction.id, 'Declined')}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                               ) : (
                                <span className="text-xs text-muted-foreground">No actions</span>
                               )}
                            </TableCell>
                        </TableRow>
                    )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No transactions match your search criteria.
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
