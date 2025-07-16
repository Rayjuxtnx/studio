
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Send } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function VirtualPayPage() {
    const { user, updateUser } = useAuth();
    const { toast } = useToast();
    const [recipientId, setRecipientId] = React.useState('');
    const [amount, setAmount] = React.useState('');

    const handleSendMoney = () => {
        const sendAmount = parseFloat(amount);
        if (!user || !recipientId || !sendAmount || sendAmount <= 0) {
            toast({
                title: 'Invalid Transfer',
                description: 'Please enter a valid recipient ID and amount.',
                variant: 'destructive',
            });
            return;
        }

        if (sendAmount > (user.walletBalance || 0)) {
            toast({
                title: 'Insufficient Funds',
                description: 'You do not have enough balance to make this transfer.',
                variant: 'destructive',
            });
            return;
        }
        
        // In a real app, you would find the recipient and update their balance.
        // For this demo, we'll just deduct from the sender's balance.
        const newBalance = (user.walletBalance || 0) - sendAmount;
        updateUser({ walletBalance: newBalance });

        toast({
            title: 'Transfer Successful!',
            description: `You have sent KES ${sendAmount.toLocaleString()} to wallet ${recipientId}.`,
        });

        setRecipientId('');
        setAmount('');
    };

    if (!user) {
        return (
             <div className="space-y-8">
                <Skeleton className="h-10 w-1/3" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <Skeleton className="h-60 w-full" />
                        <Skeleton className="h-72 w-full" />
                    </div>
                     <div className="lg:col-span-1 space-y-8">
                        <Skeleton className="h-96 w-full" />
                    </div>
                </div>
            </div>
        )
    }

  return (
    <div className="space-y-8">
        <div className="space-y-1">
             <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
                <Wallet className="h-8 w-8 text-primary" />
                VirtualPay
            </h1>
            <p className="text-muted-foreground">Your Gateway to Shop ZA Africa</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Your Wallet</CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-muted-foreground">Current Balance</p>
                            <p className="text-4xl font-bold">KES {(user.walletBalance || 0).toLocaleString()}</p>
                        </div>
                         <div>
                            <p className="text-sm text-muted-foreground">Virtual Account Number</p>
                            <p className="text-2xl font-semibold font-mono tracking-wider">{user.virtualAccountNumber || 'N/A'}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Transfer & Pay</CardTitle>
                        <CardDescription>Pay for your items or send money to any wallet on Shop ZA Africa.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="recipientId">Recipient Wallet ID</Label>
                            <Input 
                                id="recipientId" 
                                placeholder="Enter recipient's virtual account number" 
                                value={recipientId}
                                onChange={(e) => setRecipientId(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amount">Amount (KES)</Label>
                            <Input 
                                id="amount" 
                                type="number" 
                                placeholder="0.00" 
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleSendMoney} disabled={!recipientId || !amount}>
                            <Send className="mr-2 h-4 w-4" />
                            Send Money
                        </Button>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Transaction History</CardTitle>
                        <CardDescription>Your recent transactions.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center">
                                        No transactions yet.
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            <div className="lg:col-span-1">
                <Card>
                     <CardHeader>
                        <CardTitle>Featured Products</CardTitle>
                        <CardDescription>From our partner stores.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground p-8">
                        <p>Partner product promotions will appear here.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}
