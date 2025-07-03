'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Phone, Smartphone } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PayoutsSetupPage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [sellerMobileNumber, setSellerMobileNumber] = React.useState('');
    const [sellerBankName, setSellerBankName] = React.useState('');
    const [sellerBankAccountNumber, setSellerBankAccountNumber] = React.useState('');

    React.useEffect(() => {
        // Redirect if not logged in
        if (!user) {
            router.replace('/login');
        }
    }, [user, router]);

    const handleFinishSetup = () => {
        // Basic validation: ensure at least one payout method is provided if the user enters data.
        const hasMobileInfo = sellerMobileNumber.trim() !== '';
        const hasBankInfo = sellerBankName.trim() !== '' && sellerBankAccountNumber.trim() !== '';

        if (!hasMobileInfo && !hasBankInfo) {
            // If they haven't filled anything, treat it like a skip.
            router.push('/dashboard');
            return;
        }

        updateUser({
            sellerPayout: {
                mobileMoneyNumber: sellerMobileNumber,
                bankName: sellerBankName,
                bankAccountNumber: sellerBankAccountNumber,
            }
        });

        toast({
            title: 'Payout Information Saved!',
            description: 'You can now start selling on Shop Za Africa.',
        });
        
        router.push('/dashboard');
    };

    const handleSkip = () => {
        router.push('/dashboard');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Set Up Your Payouts</CardTitle>
                    <CardDescription>
                        Choose how you'd like to receive payments for your sales. You can skip this and set it up later in your settings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        <Tabs defaultValue="mobile_money">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="mobile_money">
                                    <Smartphone className="h-4 w-4 mr-2" />
                                    Mobile Money
                                </TabsTrigger>
                                <TabsTrigger value="bank">
                                    <CreditCard className="h-4 w-4 mr-2" />
                                    Bank Account
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="mobile_money" className="mt-4">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="seller-mobile-number">Payout Mobile Money Number</Label>
                                        <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            <Input 
                                                id="seller-mobile-number" 
                                                type="tel" 
                                                placeholder="+254 712 345 678"
                                                value={sellerMobileNumber}
                                                onChange={(e) => setSellerMobileNumber(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground">e.g., M-Pesa, MTN Mobile Money, Airtel Money.</p>
                                </div>
                            </TabsContent>
                            <TabsContent value="bank" className="mt-4">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="bank-name">Bank Name</Label>
                                        <Input id="bank-name" placeholder="Equity Bank" value={sellerBankName} onChange={(e) => setSellerBankName(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="bank-account">Bank Account Number</Label>
                                        <Input id="bank-account" placeholder="0123456789" value={sellerBankAccountNumber} onChange={(e) => setSellerBankAccountNumber(e.target.value)} />
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                        
                        <div className="flex flex-col sm:flex-row gap-2 mt-4">
                             <Button onClick={handleFinishSetup} className="flex-1">
                                Finish Setup
                            </Button>
                            <Button onClick={handleSkip} variant="outline" className="flex-1">
                                Skip For Now
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
