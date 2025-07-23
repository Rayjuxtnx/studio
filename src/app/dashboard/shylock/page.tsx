
'use client'

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Banknote, Percent, TrendingUp, HandCoins, Users, Clock, AlertTriangle, Wallet, ArrowUpFromLine, ArrowDownToLine, Smartphone, CreditCard, Bitcoin, QrCode, ShieldCheck, Info, Send, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Transaction, User, Post, UserLoan } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { TimeAgo } from '@/components/shared/time-ago';
import { isPast } from 'date-fns';
import { useRouter } from 'next/navigation';


export default function ShylockPage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    
    // State for wallet dialogs
    const [topUpAmount, setTopUpAmount] = React.useState('');
    const [topUpMethod, setTopUpMethod] = React.useState('mobile_money');
    const [withdrawalAmount, setWithdrawalAmount] = React.useState('');
    const [withdrawalMethod, setWithdrawalMethod] = React.useState('mobile_money');
    const [withdrawalDestination, setWithdrawalDestination] = React.useState('');

    const [postContent, setPostContent] = React.useState('');
    const [posts, setPosts] = React.useState<Post[]>([]);
    const [shylockStatus, setShylockStatus] = React.useState('unverified');
    
    const [myLoans, setMyLoans] = React.useState<UserLoan[]>([]);

    // --- Calculated Stats ---
    const totalActiveLoanPrincipal = myLoans.filter(l => l.status === 'unpaid').reduce((sum, l) => sum + l.amount, 0);
    const totalInterestEarned = myLoans.filter(l => l.status === 'paid').reduce((sum, l) => sum + (l.amount * l.interestRate / 100), 0);
    const pendingRepayments = myLoans.filter(l => l.status === 'unpaid').reduce((sum, l) => sum + (l.amount * (1 + l.interestRate / 100)), 0);
    const overdueLoansCount = myLoans.filter(l => l.status === 'unpaid' && isPast(new Date(l.dueDate))).length;
    
    const loadData = React.useCallback(() => {
        if (!user) return;
        try {
            setShylockStatus(user.kyc?.shylockStatus || 'unverified');
            setPosts(user.posts || []);

            // Find all loans issued by the current user
            const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            const allIssuedLoans: UserLoan[] = allUsers.flatMap(u => u.loans || []).filter(l => l.lenderId === user.id);
            setMyLoans(allIssuedLoans);
        } catch(e) {
            console.error("Failed to load shylock data", e);
        }
    }, [user]);

    React.useEffect(() => {
        loadData();
        window.addEventListener('storage', loadData);
        return () => window.removeEventListener('storage', loadData);
    }, [loadData]);


    const MINIMUM_TOPUP_AMOUNT = 100;
    const MINIMUM_WITHDRAWAL_AMOUNT = 50;
    
     const handleTopUp = () => {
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

            const existingTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
            const updatedTransactions = [...existingTransactions, newTransaction];
            localStorage.setItem('transactions', JSON.stringify(updatedTransactions));
            
            toast({
                title: 'Top-up Request Submitted',
                description: `Your request to top up KES ${amount.toLocaleString()} is now pending review. This may take up to 24 hours.`
            });

        } catch (e) {
            toast({ title: "Error", description: "Could not submit top-up request.", variant: "destructive"});
        }

        setTopUpAmount('');
    };
    
    const handleRequestWithdrawal = () => {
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

        try {
            const newTransaction: Transaction = {
                id: `txn_${Date.now()}`,
                userId: user.id,
                userName: user.name,
                amount: withdrawalAmountNum,
                type: 'Withdrawal' as const,
                status: 'Pending' as const,
                method: withdrawalMethod,
                date: new Date().toISOString(),
            };

            const existingTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
            const updatedTransactions = [...existingTransactions, newTransaction];
            localStorage.setItem('transactions', JSON.stringify(updatedTransactions));

            const newBalance = (user.walletBalance || 0) - withdrawalAmountNum;
            updateUser({ walletBalance: newBalance });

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
    
    const handleCreatePost = () => {
        if (!user) return;
        if (postContent.trim().length === 0) {
            toast({ title: 'Cannot post empty message', variant: 'destructive'});
            return;
        }

        const newPost: Post = {
            id: `post_${Date.now()}`,
            authorId: user.id,
            authorName: user.businessName || user.name,
            authorImage: user.image,
            text: postContent,
            createdAt: new Date().toISOString(),
            likes: 0,
            comments: [],
        };
        
        const updatedPosts = [...posts, newPost];
        updateUser({ posts: updatedPosts });
        setPosts(updatedPosts);
        
        toast({ title: "Post Published!", description: "Your post is now live on the homepage feed." });
        setPostContent('');
    }


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Lending Dashboard</h1>
       {shylockStatus !== 'verified' && (
             <Alert variant={shylockStatus === 'rejected' ? 'destructive' : 'default'}>
                {shylockStatus === 'unverified' && <AlertTriangle className="h-4 w-4" />}
                {shylockStatus === 'pending' && <Info className="h-4 w-4" />}
                {shylockStatus === 'rejected' && <AlertTriangle className="h-4 w-4" />}
                <AlertTitle>
                    {shylockStatus === 'unverified' && 'Your Shylock Account is Unverified'}
                    {shylockStatus === 'pending' && 'Your Application is Under Review'}
                    {shylockStatus === 'rejected' && 'Your Application Was Not Approved'}
                </AlertTitle>
                <AlertDescription>
                    {shylockStatus === 'unverified' && 'Please submit your profile for verification in Settings to enable all features.'}
                    {shylockStatus === 'pending' && 'We are currently reviewing your Shylock application. We will notify you once the process is complete.'}
                    {shylockStatus === 'rejected' && 'Unfortunately, we could not approve your application at this time. Please contact support for more information.'}
                </AlertDescription>
            </Alert>
        )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Active Loans</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {totalActiveLoanPrincipal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{myLoans.filter(l => l.status === 'unpaid').length} active loans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Interest Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {totalInterestEarned.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Repayments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {pendingRepayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Across {myLoans.filter(l => l.status === 'unpaid').length} loans</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Borrower Requests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
             <Button variant="link" className="p-0 h-auto text-xs" onClick={() => router.push('/dashboard/shylock/borrower-requests')}>
              Review Requests
            </Button>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Default Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueLoansCount}</div>
            <p className="text-xs text-muted-foreground">Loans currently overdue</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available to Lend</CardTitle>
            <HandCoins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {(user?.walletBalance || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Your lending capital</p>
          </CardContent>
        </Card>
      </div>

       <Card>
            <CardHeader>
                <CardTitle className="font-headline">Lending Wallet</CardTitle>
                <CardDescription>Manage your capital. Add funds to lend or withdraw your earnings.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
                <div>
                    <Label>Current Balance</Label>
                    <p className="text-3xl font-bold">KES {(user?.walletBalance || 0).toLocaleString()}</p>
                </div>
                 <div className="flex gap-2">
                     <Dialog onOpenChange={(open) => !open && setTopUpAmount('')}>
                            <DialogTrigger asChild>
                                <Button>
                                    <ArrowUpFromLine className="mr-2 h-4 w-4" />
                                    Top up 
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
                                                        <QrCode className="h-24 w-24" />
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
                            <Button variant="outline" disabled={(user?.walletBalance || 0) <= 0}>
                                <ArrowDownToLine className="mr-2 h-4 w-4" />
                                Withdraw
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
                                                    <p className="text-2xl font-bold">KES {(user?.walletBalance || 0).toLocaleString()}</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <div className="space-y-2">
                                            <Label htmlFor="withdrawal-amount">Amount to Withdraw (KES)</Label>
                                            <Input
                                                id="withdrawal-amount"
                                                type="number"
                                                placeholder={`e.g., ${Math.floor(user?.walletBalance || 0)}, Min: ${MINIMUM_WITHDRAWAL_AMOUNT}`}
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
                </div>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Create a Post</CardTitle>
                <CardDescription>Share an update or advertisement with the community.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="space-y-4">
                    <Textarea 
                        placeholder="What's on your mind? Share news about your lending packages or financial tips..."
                        value={postContent}
                        onChange={(e) => setPostContent(e.target.value)}
                    />
                    <Button onClick={handleCreatePost} disabled={!postContent.trim()}>
                        <Send className="mr-2 h-4 w-4" />
                        Publish Post
                    </Button>
                </div>
                
                <div className="mt-8 space-y-4">
                    <h3 className="text-lg font-semibold">Your Recent Posts</h3>
                    {posts && posts.length > 0 ? (
                        <div className="space-y-4">
                            {posts.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(post => (
                                <div key={post.id} className="border p-4 rounded-md">
                                    <p className="text-sm text-muted-foreground"><TimeAgo date={post.createdAt} /></p>
                                    <p className="mt-1">{post.text}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">You have not made any posts yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Active Loans</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loan ID</TableHead>
                <TableHead>Borrower</TableHead>
                <TableHead>Principal</TableHead>
                <TableHead>Interest</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myLoans.filter(l => l.status === 'unpaid').length > 0 ? (
                myLoans.filter(l => l.status === 'unpaid').map(loan => {
                  // Find borrower name from all users
                  const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
                  const borrower = allUsers.find(u => u.id === loan.borrowerId);
                  return (
                    <TableRow key={loan.orderId}>
                      <TableCell className="font-mono">{loan.orderId}</TableCell>
                      <TableCell>{borrower?.name || 'Unknown'}</TableCell>
                      <TableCell>KES {loan.amount.toLocaleString()}</TableCell>
                      <TableCell>{loan.interestRate}%</TableCell>
                      <TableCell>{new Date(loan.dueDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button variant="link" size="sm" className="p-0 h-auto">View Details</Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                 <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                    No active loans.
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
