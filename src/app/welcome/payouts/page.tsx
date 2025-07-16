
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Mail, Phone, Smartphone } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PayoutsSetupPage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [sellerMobileNumber, setSellerMobileNumber] = React.useState('');
    const [sellerPaypalEmail, setSellerPaypalEmail] = React.useState('');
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
        const hasPaypalInfo = sellerPaypalEmail.trim() !== '';
        const hasBankInfo = sellerBankName.trim() !== '' && sellerBankAccountNumber.trim() !== '';

        if (!hasMobileInfo && !hasBankInfo && !hasPaypalInfo) {
            // If they haven't filled anything, treat it like a skip.
            router.push('/dashboard');
            return;
        }

        updateUser({
            sellerPayout: {
                mobileMoneyNumber: sellerMobileNumber,
                paypalEmail: sellerPaypalEmail,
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
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="mobile_money">
                                    <Smartphone className="h-4 w-4 mr-2" />
                                    Mobile Money
                                </TabsTrigger>
                                <TabsTrigger value="paypal">
                                     <svg role="img" viewBox="0 0 24 24" className="h-4 w-4 mr-2 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
                                    PayPal
                                </TabsTrigger>
                                <TabsTrigger value="bank">
                                    <CreditCard className="h-4 w-4 mr-2" />
                                    Bank Account
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="mobile_money" className="mt-4">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="seller-mobile-number">M-Pesa / Mobile Money Number</Label>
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
                                </div>
                            </TabsContent>
                            <TabsContent value="paypal" className="mt-4">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="seller-paypal-email">PayPal Email</Label>
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-4 w-4 text-muted-foreground" />
                                            <Input 
                                                id="seller-paypal-email" 
                                                type="email" 
                                                placeholder="you@example.com"
                                                value={sellerPaypalEmail}
                                                onChange={(e) => setSellerPaypalEmail(e.target.value)}
                                            />
                                        </div>
                                    </div>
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
