
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import type { User, LendingPackage, LoanRequest } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User as UserIcon, Banknote, Percent, Calendar, CheckCircle, HandCoins, ArrowLeft, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Link from 'next/link';

export default function LenderLoanApplicationPage({ params }: { params: { lenderId: string } }) {
    const { user: currentUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [lender, setLender] = React.useState<User | null>(null);
    const [selectedPackage, setSelectedPackage] = React.useState<LendingPackage | null>(null);
    const [loanAmount, setLoanAmount] = React.useState('');
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    React.useEffect(() => {
        const lenderId = params.lenderId;
        if (lenderId) {
            try {
                const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
                const foundLender = allUsers.find(u => u.id === lenderId);
                setLender(foundLender || null);
                if (foundLender?.lendingPackages?.length) {
                    setSelectedPackage(foundLender.lendingPackages[0]);
                }
            } catch (error) {
                console.error("Failed to load lender data", error);
            }
        }
    }, [params.lenderId]);

    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        const lenderId = params.lenderId;
        if (!currentUser) {
            toast({ title: "Please log in", description: "You must be logged in to apply for a loan.", variant: "destructive" });
            router.push('/login');
            return;
        }
        if (!selectedPackage || !lender) return;

        const amount = parseFloat(loanAmount);
        if (isNaN(amount) || amount <= 0) {
            toast({ title: "Invalid Amount", description: "Please enter a valid loan amount.", variant: "destructive" });
            return;
        }

        if (amount < selectedPackage.minAmount || amount > selectedPackage.maxAmount) {
             toast({ title: "Amount out of range", description: `Please enter an amount between KES ${selectedPackage.minAmount.toLocaleString()} and KES ${selectedPackage.maxAmount.toLocaleString()}.`, variant: "destructive" });
            return;
        }

        setIsSubmitting(true);
        
        try {
            const newLoanRequest: LoanRequest = {
                id: `lr_${Date.now()}`,
                borrowerId: currentUser.id,
                borrowerName: currentUser.name,
                borrowerImage: currentUser.image,
                lenderId: lender.id,
                packageId: selectedPackage.id,
                packageName: selectedPackage.packageName,
                repaymentPeriodDays: selectedPackage.repaymentPeriodDays, // Pass this through
                requestedAmount: amount,
                status: 'pending',
                createdAt: new Date().toISOString(),
            };
            
            const existingRequests: LoanRequest[] = JSON.parse(localStorage.getItem('loan_requests') || '[]');
            localStorage.setItem('loan_requests', JSON.stringify([newLoanRequest, ...existingRequests]));

            toast({
                title: "Application Sent!",
                description: `Your loan request has been sent to ${lender.name}. You will be notified of their decision.`,
            });
            router.push('/dashboard/loans');

        } catch (error) {
             toast({
                title: "Application Failed",
                description: "Could not submit your loan application. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!lender) {
        return <div className="container mx-auto px-4 py-12 text-center">Loading lender information...</div>;
    }

    return (
        <div className="bg-muted/40 min-h-screen py-12">
            <div className="container mx-auto px-4">
                 <Button variant="ghost" asChild className="mb-4">
                    <Link href={`/seller/${params.lenderId}`}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Lender's Profile
                    </Link>
                </Button>
                <Card className="max-w-4xl mx-auto">
                     <CardHeader className="text-center">
                        <Avatar className="h-20 w-20 mx-auto mb-4">
                            <AvatarImage src={lender.image} />
                            <AvatarFallback><UserIcon /></AvatarFallback>
                        </Avatar>
                        <CardTitle className="font-headline text-2xl">Apply for a Loan from {lender.businessName || lender.name}</CardTitle>
                        <CardDescription>Select a loan package and enter your desired amount.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleApply} className="space-y-8">
                            <div>
                                <Label className="text-lg font-semibold">1. Choose a Loan Package</Label>
                                <RadioGroup 
                                    value={selectedPackage?.id}
                                    onValueChange={(id) => {
                                        const pkg = lender.lendingPackages?.find(p => p.id === id);
                                        setSelectedPackage(pkg || null);
                                    }}
                                    className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4"
                                >
                                    {lender.lendingPackages?.map(pkg => (
                                        <Label key={pkg.id} htmlFor={pkg.id} className="flex flex-col rounded-lg border p-4 cursor-pointer hover:bg-accent/50 has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-bold">{pkg.packageName}</h4>
                                                <RadioGroupItem value={pkg.id} id={pkg.id} />
                                            </div>
                                            <div className="space-y-2 text-sm text-muted-foreground mt-2">
                                                 <div className="flex items-center gap-2"><Banknote className="h-4 w-4" /> KES {pkg.minAmount.toLocaleString()} - {pkg.maxAmount.toLocaleString()}</div>
                                                 <div className="flex items-center gap-2"><Percent className="h-4 w-4" /> {pkg.interestRate}% Interest</div>
                                                 <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /> {pkg.repaymentPeriodDays} Day Term</div>
                                            </div>
                                        </Label>
                                    ))}
                                </RadioGroup>
                            </div>
                            
                            {selectedPackage && (
                                <div className="space-y-4 pt-8 border-t">
                                     <Label htmlFor="loan-amount" className="text-lg font-semibold">2. Enter Loan Amount</Label>
                                     <Input
                                        id="loan-amount"
                                        type="number"
                                        placeholder={`Enter amount (KES ${selectedPackage.minAmount.toLocaleString()} - ${selectedPackage.maxAmount.toLocaleString()})`}
                                        value={loanAmount}
                                        onChange={(e) => setLoanAmount(e.target.value)}
                                        required
                                    />
                                </div>
                            )}

                             <Button type="submit" size="lg" className="w-full" disabled={!selectedPackage || !loanAmount || isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Submit Application'}
                                <Send className="ml-2 h-4 w-4" />
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
