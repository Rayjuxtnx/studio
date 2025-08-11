
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Send, ArrowDownToLine, ArrowUpFromLine, CreditCard, Smartphone, Banknote, Mail, Bitcoin, QrCode, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Link from 'next/link';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { User, Order } from '@/lib/types';
import type { Transaction } from '@/lib/types';
import QRCode from 'qrcode.react';

export default function VirtualPayPage() {
    const { user, updateUser } = useAuth();
    const { toast } = useToast();
    const [recipientId, setRecipientId] = React.useState('');
    const [transferAmount, setTransferAmount] = React.useState('');
    const [withdrawalAmount, setWithdrawalAmount] = React.useState('');
    const [withdrawalMethod, setWithdrawalMethod] = React.useState('mobile_money');
    const [withdrawalDestination, setWithdrawalDestination] = React.useState('');
    const [isConfirmingTransfer, setIsConfirmingTransfer] = React.useState(false);
    const [isAccountNumberVisible, setIsAccountNumberVisible] = React.useState(false);

    const [transactions, setTransactions] = React.useState<Transaction[]>([]);


    const [topUpAmount, setTopUpAmount] = React.useState('');
    const [topUpMethod, setTopUpMethod] = React.useState('mobile_money');
    
    const fetchTransactions = React.useCallback(() => {
        if (user) {
            try {
                const allTransactions: Transaction[] = JSON.parse(localStorage.getItem('transactions') || '[]');
                const userTransactions = allTransactions
                    .filter(t => t.userId === user.id || t.recipientId === user.id)
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                setTransactions(userTransactions);
            } catch (e) {
                console.error("Failed to load user transactions", e);
            }
        }
    }, [user]);

    React.useEffect(() => {
        if (user && !user.virtualAccountNumber) {
            const newAccountNumber = Math.floor(100000000000 + Math.random() * 900000000000).toString();
            updateUser({ virtualAccountNumber: newAccountNumber });
        }
        
        fetchTransactions();

    }, [user, updateUser, fetchTransactions]);

    const TRANSFER_FEE_PERCENTAGE = 0.04;
    const MINIMUM_TRANSFER_AMOUNT = 200;
    const MINIMUM_TOPUP_AMOUNT = 100;
    const MINIMUM_WITHDRAWAL_AMOUNT = 50;
    
    const sendAmount = parseFloat(transferAmount) || 0;
    const transferFee = sendAmount * TRANSFER_FEE_PERCENTAGE;
    const totalDeduction = sendAmount + transferFee;

    const handleSendMoney = async () => {
        if (!user) return;
        
        if (!/^\d{12}$/.test(recipientId)) {
            toast({
                title: 'Invalid Account Number',
                description: 'Please enter a valid 12-digit virtual account number.',
                variant: 'destructive',
            });
            return;
        }

        if (sendAmount < MINIMUM_TRANSFER_AMOUNT) {
             toast({
                title: 'Amount Too Low',
                description: `The minimum transfer amount is KES ${MINIMUM_TRANSFER_AMOUNT}.`,
                variant: 'destructive',
            });
            return;
        }
        
        if (totalDeduction > (user.walletBalance || 0)) {
            toast({
                title: 'Insufficient Funds',
                description: `Your balance is too low to cover the amount and the ${TRANSFER_FEE_PERCENTAGE * 100}% fee.`,
                variant: 'destructive',
            });
            return;
        }

        if (recipientId === user.virtualAccountNumber) {
            toast({
                title: 'Invalid Recipient',
                description: 'You cannot send money to your own account.',
                variant: 'destructive',
            });
            return;
        }
        
        const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        const recipientUser = allUsers.find(u => u.virtualAccountNumber === recipientId);

        if (!recipientUser) {
            toast({
                title: 'Recipient Not Found',
                description: 'No user found with this virtual account number.',
                variant: 'destructive',
            });
            return;
        }
        setIsConfirmingTransfer(true);
    };

    const executeTransfer = async () => {
        if (!user) return;
        
        const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        const recipientUser = allUsers.find(u => u.virtualAccountNumber === recipientId);
        
        if (!recipientUser) {
            toast({ title: 'Recipient not found', variant: 'destructive' });
            return;
        }
        
        try {
            const allTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
            const newTransaction: Transaction = {
                id: `txn_${Date.now()}`,
                userId: user.id,
                userName: user.name,
                recipientId: recipientUser.id,
                recipientName: recipientUser.name,
                amount: sendAmount,
                type: 'Transfer',
                status: 'Pending',
                method: 'VirtualPay',
                date: new Date().toISOString()
            };
            
            allTransactions.unshift(newTransaction);
            localStorage.setItem('transactions', JSON.stringify(allTransactions));
            
            await updateUser({ walletBalance: (user.walletBalance || 0) - totalDeduction });

            fetchTransactions();

            toast({
                title: 'Transfer Sent for Processing!',
                description: `Your transfer of KES ${sendAmount.toLocaleString()} to ${recipientUser.name} is being processed.`,
            });

            setRecipientId('');
            setTransferAmount('');
        } catch(e) {
            toast({ title: "Error", description: "Could not complete transfer.", variant: "destructive"});
        } finally {
            setIsConfirmingTransfer(false);
        }
    }
    
    const handleRequestWithdrawal = async () => {
        if (!user) return;
        const withdrawalAmountNum = parseFloat(withdrawalAmount) || 0;
        
        if (withdrawalAmountNum < MINIMUM_WITHDRAWAL_AMOUNT) {
            toast({ title: "Amount Too Low", description: `Minimum withdrawal amount is KES ${MINIMUM_WITHDRAWAL_AMOUNT}.`, variant: "destructive" });
            return;
        }
        if (withdrawalAmountNum > (user.walletBalance || 0)) {
            toast({ title: "Insufficient Funds", description: "Your withdrawal request exceeds your available balance.", variant: "destructive" });
            return;
        }
        if (!withdrawalDestination.trim()) {
            toast({ title: "Destination Required", description: "Please enter your withdrawal destination details.", variant: "destructive" });
            return;
        }

        const newBalance = (user.walletBalance || 0) - withdrawalAmountNum;
        
        try {
            const allTransactions: Transaction[] = JSON.parse(localStorage.getItem('transactions') || '[]');
            const newTransaction: Transaction = {
                id: `txn_${Date.now()}`,
                userId: user.id,
                userName: user.name,
                amount: withdrawalAmountNum,
                type: 'Withdrawal',
                status: 'Pending',
                method: withdrawalMethod,
                date: new Date().toISOString()
            };
            allTransactions.unshift(newTransaction);
            localStorage.setItem('transactions', JSON.stringify(allTransactions));

            await updateUser({ walletBalance: newBalance });
            fetchTransactions();
            
            toast({
                title: "Withdrawal Request Submitted",
                description: `Your request to withdraw KES ${withdrawalAmountNum.toLocaleString()} via ${withdrawalMethod} is now pending admin approval.`
            });

            setWithdrawalAmount('');
            setWithdrawalMethod('mobile_money');
            setWithdrawalDestination('');
        } catch (e) {
             toast({ title: "Error", description: "Could not submit withdrawal request.", variant: "destructive"});
        }
    };

    const handleTopUp = async () => {
        const amount = parseFloat(topUpAmount);
        if (!user || !amount || amount < MINIMUM_TOPUP_AMOUNT) {
            toast({
                title: 'Invalid Amount',
                description: `Please enter a valid amount. The minimum top up is KES ${MINIMUM_TOPUP_AMOUNT}.`,
                variant: 'destructive'
            });
            return;
        }
        
        try {
            const allTransactions: Transaction[] = JSON.parse(localStorage.getItem('transactions') || '[]');
            const newTransaction: Transaction = {
                id: `txn_${Date.now()}`,
                userId: user.id,
                userName: user.name,
                amount: amount,
                type: 'Top-up' as const,
                status: 'Pending' as const,
                method: topUpMethod,
                date: new Date().toISOString(),
            };
            
            allTransactions.unshift(newTransaction);
            localStorage.setItem('transactions', JSON.stringify(allTransactions));
            fetchTransactions();

            toast({
                title: 'Top-up Request Submitted',
                description: `Your request to top up KES ${amount.toLocaleString()} is now pending review. This may take up to 24 hours.`
            });
            setTopUpAmount('');
        } catch (e) {
             toast({ title: "Error", description: "Could not submit top-up request.", variant: "destructive"});
        }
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
    <>
    <AlertDialog open={isConfirmingTransfer} onOpenChange={setIsConfirmingTransfer}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Confirm Transfer</AlertDialogTitle>
                <AlertDialogDescription>
                    Please review the details below before confirming the transfer. This action cannot be undone.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4 space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Recipient Account</span>
                    <span className="font-mono">{recipientId}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Amount to send</span>
                    <span className="font-semibold">KES {sendAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Transfer Fee (4%)</span>
                    <span className="font-semibold">KES {transferFee.toLocaleString()}</span>
                </div>
                 <Separator />
                 <div className="flex justify-between items-center text-lg">
                    <span className="font-bold">Total to be Deducted</span>
                    <span className="font-bold">KES {totalDeduction.toLocaleString()}</span>
                </div>
            </div>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={executeTransfer}>Confirm & Send</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>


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
                            <div className="flex items-center gap-2">
                                <p className="text-sm text-muted-foreground">Virtual Account Number</p>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => setIsAccountNumberVisible(!isAccountNumberVisible)}
                                    aria-label={isAccountNumberVisible ? 'Hide account number' : 'Show account number'}
                                >
                                    {isAccountNumberVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </Button>
                            </div>
                            <p className={cn(
                                "text-2xl font-semibold font-mono tracking-wider transition-all",
                                !isAccountNumberVisible && "blur-sm"
                            )}>
                                {user.virtualAccountNumber || 'Generating...'}
                            </p>
                        </div>
                    </CardContent>
                     <CardFooter className="flex flex-wrap gap-2">
                        <Dialog onOpenChange={(open) => !open && setTopUpAmount('')}>
                            <DialogTrigger asChild>
                                <Button>
                                    <ArrowUpFromLine className="mr-2 h-4 w-4" />
                                    Top up Wallet
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle className="font-headline">Top up your Wallet</DialogTitle>
                                    <DialogDescription>
                                        Add funds to your VirtualPay wallet using your preferred method.
                                    </DialogDescription>
                                </DialogHeader>
                                <ScrollArea className="h-full max-h-[60vh] pr-6">
                                    <div className="space-y-4 py-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="topup-amount">Amount (KES)</Label>
                                            <Input
                                                id="topup-amount"
                                                type="number"
                                                placeholder={`e.g., 5000, Min: ${MINIMUM_TOPUP_AMOUNT}`}
                                                value={topUpAmount}
                                                onChange={(e) => setTopUpAmount(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Payment Method</Label>
                                            <RadioGroup 
                                                value={topUpMethod} 
                                                onValueChange={setTopUpMethod}
                                                className="space-y-2"
                                            >
                                                <Label className="flex items-center space-x-3 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                    <RadioGroupItem value="mobile_money" id="mobile_money_topup" />
                                                    <Smartphone className="h-5 w-5" />
                                                    <span className="font-medium">Mobile Money</span>
                                                </Label>
                                                <Label className="flex items-center space-x-3 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                    <RadioGroupItem value="card" id="card_topup" />
                                                    <CreditCard className="h-5 w-5" />
                                                    <span className="font-medium">Credit/Debit Card</span>
                                                </Label>
                                                <Label className="flex items-center space-x-3 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                    <RadioGroupItem value="paypal" id="paypal_topup" />
                                                        <a href="https://www.paypal.com/signin" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                                                            <svg role="img" viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24-.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
                                                            <span className="font-medium">PayPal</span>
                                                        </a>
                                                </Label>
                                                <Label className="flex items-center space-x-3 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                    <RadioGroupItem value="crypto" id="crypto_topup" />
                                                    <Bitcoin className="h-5 w-5" />
                                                    <span className="font-medium">Crypto</span>
                                                </Label>
                                            </RadioGroup>
                                        </div>
                                        
                                        <div className="mt-4 pt-4 border-t">
                                            {topUpMethod === 'mobile_money' && (
                                                <div className="space-y-2">
                                                    <Label htmlFor="mobile-number">Mobile Money Number</Label>
                                                    <Input id="mobile-number" type="tel" placeholder="+254 712 345 678" />
                                                </div>
                                            )}
                                            {topUpMethod === 'card' && (
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor="card-number">Card Number</Label>
                                                        <Input id="card-number" placeholder="**** **** **** 1234" />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label htmlFor="expiry">Expiry</Label>
                                                            <Input id="expiry" placeholder="MM/YY" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label htmlFor="cvc">CVC</Label>
                                                            <Input id="cvc" placeholder="123" />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            {topUpMethod === 'paypal' && (
                                                <div className="space-y-2">
                                                    <Label>Redirect to PayPal</Label>
                                                    <Button variant="outline" className="w-full" asChild>
                                                        <a href="https://www.paypal.com/signin" target="_blank" rel="noopener noreferrer">
                                                            <svg role="img" viewBox="0 0 24 24" className="h-4 w-4 mr-2 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24-.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
                                                            Login with PayPal
                                                        </a>
                                                    </Button>
                                                </div>
                                            )}
                                            {topUpMethod === 'crypto' && (
                                                <div className="space-y-2 text-center">
                                                    <Label>Pay with Crypto</Label>
                                                    <div className="p-4 bg-muted rounded-md flex flex-col items-center gap-2">
                                                        <QRCode value="bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" size={128} />
                                                        <Input readOnly disabled value="bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" className="text-center" />
                                                        <p className="text-xs text-muted-foreground">Send BTC to the address above</p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </ScrollArea>
                                <DialogFooter className="mt-4 pt-4 border-t">
                                    <Button
                                        onClick={handleTopUp}
                                        disabled={!topUpAmount || parseFloat(topUpAmount || '0') < MINIMUM_TOPUP_AMOUNT}
                                        className="w-full"
                                    >
                                        Proceed
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog onOpenChange={(open) => !open && (setWithdrawalAmount(''), setWithdrawalMethod('mobile_money'), setWithdrawalDestination(''))}>
                            <DialogTrigger asChild>
                                <Button variant="outline" disabled={(user.walletBalance || 0) <= 0}>
                                    <ArrowDownToLine className="mr-2 h-4 w-4" />
                                    Withdraw Funds
                                </Button>
                            </DialogTrigger>
                           <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle className="font-headline">Request Withdrawal</DialogTitle>
                                        <DialogDescription>
                                            Withdraw funds to your destination. Requests are processed within 2-3 business days.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <ScrollArea className="max-h-[60vh] pr-6">
                                        <div className="space-y-4 py-4">
                                            <Card className="bg-muted/50">
                                                <CardContent className="p-4 space-y-2">
                                                    <div>
                                                        <Label>Available Balance</Label>
                                                        <p className="text-2xl font-bold">KES {(user.walletBalance || 0).toLocaleString()}</p>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                            <div className="space-y-2">
                                                <Label htmlFor="withdrawal-amount">Amount to Withdraw (KES)</Label>
                                                <Input
                                                    id="withdrawal-amount"
                                                    type="number"
                                                    placeholder={`e.g., ${Math.floor(user.walletBalance || 0)}, Min: ${MINIMUM_WITHDRAWAL_AMOUNT}`}
                                                    value={withdrawalAmount}
                                                    onChange={(e) => setWithdrawalAmount(e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Withdrawal Method</Label>
                                                <RadioGroup 
                                                    value={withdrawalMethod} 
                                                    onValueChange={setWithdrawalMethod}
                                                    className="grid grid-cols-3 gap-2"
                                                >
                                                    <Label className="flex flex-col items-center justify-center text-center space-y-2 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                        <RadioGroupItem value="mobile_money" id="mobile_money_withdraw" className="sr-only" />
                                                        <Smartphone className="h-6 w-6" />
                                                        <span className="font-medium text-xs">Mobile Money</span>
                                                    </Label>
                                                    <Label className="flex flex-col items-center justify-center text-center space-y-2 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                        <RadioGroupItem value="paypal" id="paypal_withdraw" className="sr-only" />
                                                        <svg role="img" viewBox="0 0 24 24" className="h-6 w-6 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24-.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
                                                        <span className="font-medium text-xs">PayPal</span>
                                                    </Label>
                                                    <Label className="flex flex-col items-center justify-center text-center space-y-2 rounded-md border p-3 cursor-pointer has-[:checked]:border-primary">
                                                        <RadioGroupItem value="bank" id="bank_withdraw" className="sr-only" />
                                                        <Banknote className="h-6 w-6" />
                                                        <span className="font-medium text-xs">Bank</span>
                                                    </Label>
                                                </RadioGroup>
                                            </div>
                                            <div className="space-y-2">
                                                {withdrawalMethod === 'mobile_money' && (
                                                    <div>
                                                        <Label htmlFor="withdrawal-destination-mobile">M-Pesa / Mobile Number</Label>
                                                        <Input id="withdrawal-destination-mobile" type="tel" placeholder="+254712345678" value={withdrawalDestination} onChange={(e) => setWithdrawalDestination(e.target.value)} />
                                                    </div>
                                                )}
                                                {withdrawalMethod === 'paypal' && (
                                                    <div>
                                                        <Label htmlFor="withdrawal-destination-paypal">PayPal Email</Label>
                                                        <Input id="withdrawal-destination-paypal" type="email" placeholder="you@example.com" value={withdrawalDestination} onChange={(e) => setWithdrawalDestination(e.target.value)} />
                                                    </div>
                                                )}
                                                {withdrawalMethod === 'bank' && (
                                                    <div>
                                                        <Label htmlFor="withdrawal-destination-bank">Bank Account Number</Label>
                                                        <Input id="withdrawal-destination-bank" placeholder="Enter bank account number" value={withdrawalDestination} onChange={(e) => setWithdrawalDestination(e.target.value)} />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </ScrollArea>
                                    <DialogFooter className="pt-4 border-t">
                                        <Button
                                            onClick={handleRequestWithdrawal}
                                            disabled={!withdrawalAmount || !withdrawalMethod || parseFloat(withdrawalAmount) < MINIMUM_WITHDRAWAL_AMOUNT || parseFloat(withdrawalAmount) > (user.walletBalance || 0)}
                                        >
                                            Confirm Withdrawal
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                        </Dialog>
                    </CardFooter>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Transfer &amp; Pay</CardTitle>
                        <CardDescription>Pay for your items or send money to any wallet on Shop ZA Africa.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="recipientId">Recipient Virtual Account Number</Label>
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
                                value={transferAmount}
                                onChange={(e) => setTransferAmount(e.target.value)}
                            />
                            {sendAmount > 0 && (
                               <p className="text-xs text-muted-foreground pt-1">
                                   Fee (4%): KES {transferFee.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}. Total: KES {totalDeduction.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                </p>
                            )}
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleSendMoney} disabled={!recipientId || !transferAmount}>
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
                                {transactions.length > 0 ? (
                                    transactions.slice(0, 5).map(t => {
                                        const isSender = t.userId === user.id;
                                        let description, amountClass, sign;

                                        if (t.type === 'Transfer') {
                                            if (isSender) {
                                                description = `To: ${t.recipientName}`;
                                                amountClass = 'text-destructive';
                                                sign = '-';
                                            } else {
                                                description = `From: ${t.userName}`;
                                                amountClass = 'text-green-600';
                                                sign = '+';
                                            }
                                        } else {
                                            description = `Via: ${t.method}`;
                                            if (t.type === 'Top-up') {
                                                amountClass = 'text-green-600';
                                                sign = '+';
                                            } else {
                                                amountClass = 'text-destructive';
                                                sign = '-';
                                            }
                                        }

                                        return (
                                            <TableRow key={t.id}>
                                                <TableCell className="text-xs">{new Date(t.date).toLocaleDateString()}</TableCell>
                                                <TableCell>
                                                    <p className="font-medium">{t.type}</p>
                                                    <p className="text-xs text-muted-foreground">{description}</p>
                                                </TableCell>
                                                <TableCell className={cn("text-right font-semibold", amountClass)}>
                                                    {sign} KES {t.amount.toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            No transactions yet.
                                        </TableCell>
                                    </TableRow>
                                )}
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
    </>
  );
}
