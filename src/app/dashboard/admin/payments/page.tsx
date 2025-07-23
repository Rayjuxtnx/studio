
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Search, Landmark, DollarSign, Clock, CheckCircle, ArrowUpFromLine, ArrowDownToLine, ShoppingCart, Send, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { User, Report } from '@/lib/types';


// Let's define a type for our transactions right here for clarity
type Transaction = {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  type: 'Top-up' | 'Withdrawal' | 'Purchase' | 'Transfer';
  status: 'Pending' | 'Completed' | 'Failed';
  method: string;
  date: string;
  recipientId?: string;
  recipientName?: string;
};

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  Completed: 'default',
  Pending: 'secondary',
  Failed: 'destructive',
};

const typeIconMap: { [key: string]: React.ElementType } = {
  'Top-up': ArrowUpFromLine,
  'Withdrawal': ArrowDownToLine,
  'Purchase': ShoppingCart,
  'Transfer': Send,
};

export default function AdminPaymentsPage() {
    const { toast } = useToast();
    const [transactions, setTransactions] = React.useState<Transaction[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [stats, setStats] = React.useState({
        totalVolume: 0,
        pendingWithdrawals: 0,
        pendingAmount: 0,
        successfulPayouts: 0,
        totalAvailablePayout: 0,
    });

    const loadData = () => {
        try {
            const storedTransactions = localStorage.getItem('transactions');
            const storedUsers = localStorage.getItem('users');
            const parsedTransactions: Transaction[] = storedTransactions ? JSON.parse(storedTransactions) : [];
            const parsedUsers: User[] = storedUsers ? JSON.parse(storedUsers) : [];
            
            setTransactions(parsedTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            
            // Calculate stats
            const totalVolume = parsedTransactions.filter(t => t.status === 'Completed').reduce((sum, t) => sum + t.amount, 0);
            const pending = parsedTransactions.filter(t => (t.type === 'Withdrawal' || t.type === 'Top-up' || t.type === 'Transfer') && t.status === 'Pending');
            const pendingWithdrawals = pending.length;
            const pendingAmount = pending.reduce((sum, t) => sum + t.amount, 0);
            const successfulPayouts = parsedTransactions.filter(t => t.type === 'Withdrawal' && t.status === 'Completed').reduce((sum, t) => sum + t.amount, 0);
            
            // Calculate total funds in seller wallets
            const totalAvailablePayout = parsedUsers.reduce((sum, user) => sum + (user.walletBalance || 0), 0);
            
            setStats({ totalVolume, pendingWithdrawals, pendingAmount, successfulPayouts, totalAvailablePayout });
        } catch (e) {
            console.error("Failed to load transactions", e);
        }
    };

    React.useEffect(() => {
        loadData();
    }, []);

    const handleAction = (transactionId: string, action: 'Approved' | 'Declined') => {
        const transaction = transactions.find(t => t.id === transactionId);
        if (!transaction) return;

        try {
            const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            let newStatus: Transaction['status'] = action === 'Approved' ? 'Completed' : 'Failed';
            
            // Handle wallet updates based on transaction type and action
            if (action === 'Approved') {
                if (transaction.type === 'Top-up') {
                    const userIndex = users.findIndex(u => u.id === transaction.userId);
                    if (userIndex > -1) {
                        users[userIndex].walletBalance = (users[userIndex].walletBalance || 0) + transaction.amount;
                    }
                }
                if (transaction.type === 'Transfer') {
                    const recipientIndex = users.findIndex(u => u.id === transaction.recipientId);
                    if (recipientIndex > -1) {
                         users[recipientIndex].walletBalance = (users[recipientIndex].walletBalance || 0) + transaction.amount;
                    } else {
                        // Recipient not found, fail the transaction and refund sender
                        toast({ title: 'Recipient Not Found', description: 'Could not complete transfer. Refunding sender.', variant: 'destructive'});
                        newStatus = 'Failed';
                        // Refund logic is handled in the 'Declined' block, so we fall through
                    }
                }
            }
            
            if (newStatus === 'Failed' || action === 'Declined') { // Refund logic for failed or declined transactions
                 const userIndex = users.findIndex(u => u.id === transaction.userId);
                 if (userIndex > -1) {
                    if (transaction.type === 'Transfer') { // Refund sender on failed transfer
                        const transferFee = transaction.amount * 0.04;
                        const totalDeduction = transaction.amount + transferFee;
                        users[userIndex].walletBalance = (users[userIndex].walletBalance || 0) + totalDeduction;
                        toast({ title: 'Transfer Refunded', description: `Refunded KES ${totalDeduction} to ${users[userIndex].name}.`});
                    } else if (transaction.type === 'Withdrawal') { // Refund user on failed withdrawal
                        users[userIndex].walletBalance = (users[userIndex].walletBalance || 0) + transaction.amount;
                        toast({ title: 'Withdrawal Refunded', description: `Refunded KES ${transaction.amount} to ${users[userIndex].name}.`});
                    }
                 }
            }
            
            localStorage.setItem('users', JSON.stringify(users));

            // Update transaction status
            const updatedTransactions = transactions.map(t => t.id === transactionId ? { ...t, status: newStatus } : t);
            localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

            toast({
                title: `Transaction ${newStatus}`,
                description: `Transaction ID ${transaction.id} has been ${newStatus.toLowerCase()}.`,
            });
            
            // Refresh the list from storage
            loadData();

        } catch (e) {
            console.error("Failed to process transaction action", e);
            toast({ title: 'Error', description: 'Could not update transaction.', variant: 'destructive' });
        }
    };
    
    const filteredTransactions = transactions.filter(t => 
        t.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (t.userId && t.userId.toLowerCase().includes(searchTerm.toLowerCase())) ||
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
                    <div className="text-2xl font-bold">KES {stats.totalVolume.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Sum of all completed transactions</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES {stats.pendingAmount.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">{stats.pendingWithdrawals} pending requests</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Successful Payouts</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES {stats.successfulPayouts.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Available for Payout</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES {stats.totalAvailablePayout.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Sum of all user wallet balances.</p>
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
                                {transaction.type === 'Transfer' ? (
                                    <div className="text-xs text-muted-foreground">To: {transaction.recipientName}</div>
                                ) : (
                                    <div className="text-xs text-muted-foreground">{transaction.userId}</div>
                                )}
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <TypeIcon className="h-4 w-4" />
                                    {transaction.type}
                                </div>
                            </TableCell>
                            <TableCell className={`font-semibold ${transaction.type === 'Top-up' || transaction.type === 'Purchase' ? 'text-green-600' : 'text-destructive'}`}>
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
                    No transactions found.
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
