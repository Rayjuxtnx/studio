
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Percent, Info, ShieldCheck, Send, AlertCircle, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/use-auth';

export default function ShylockSettingsPage() {
    const { user, updateUser } = useAuth();
    const { toast } = useToast();
    const [defaultInterestRate, setDefaultInterestRate] = React.useState(10);
    const [maxLendingAmount, setMaxLendingAmount] = React.useState(100000);
    const [lateFee, setLateFee] = React.useState(5);
    const [lendingPractices, setLendingPractices] = React.useState('');
    const shylockStatus = user?.kyc?.shylockStatus || 'unverified';

    const handleSave = () => {
        toast({
            title: "Settings Saved",
            description: "Your lending settings have been updated.",
        });
    };

    const handleVerificationSubmit = () => {
        if (lendingPractices.trim().length < 50) {
            toast({
                title: 'More Information Needed',
                description: 'Please describe your lending practices in at least 50 characters.',
                variant: 'destructive',
            });
            return;
        }
        updateUser({ kyc: { ...user?.kyc, shylockStatus: 'pending' } });
        toast({
            title: 'Verification Submitted!',
            description: 'Your Shylock application is under review. This may take 2-3 business days.',
        });
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Lending Settings</h1>
      <Tabs defaultValue="lending_params">
        <TabsList>
          <TabsTrigger value="lending_params">Lending Parameters</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
        </TabsList>
        <TabsContent value="lending_params" className="mt-6 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Lending Parameters</CardTitle>
                    <CardDescription>Configure your default lending terms and limits. These can be overridden for individual loans.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="space-y-4">
                        <Label htmlFor="interest-rate">Default Interest Rate (%)</Label>
                        <div className="flex items-center gap-4">
                            <Slider
                                id="interest-rate"
                                min={1}
                                max={50}
                                step={1}
                                value={[defaultInterestRate]}
                                onValueChange={(value) => setDefaultInterestRate(value[0])}
                            />
                            <div className="flex items-center gap-2 border rounded-md px-3 w-28">
                                <Input 
                                    type="number" 
                                    className="w-16 border-0 p-0 text-right text-lg font-bold focus-visible:ring-0" 
                                    value={defaultInterestRate} 
                                    onChange={(e) => setDefaultInterestRate(Number(e.target.value))}
                                />
                                <Percent className="h-5 w-5 text-muted-foreground" />
                            </div>
                        </div>
                    </div>

                     <div className="space-y-2">
                        <Label htmlFor="max-lending-amount">Maximum Lending Amount (KES)</Label>
                        <Input
                            id="max-lending-amount"
                            type="number"
                            value={maxLendingAmount}
                            onChange={(e) => setMaxLendingAmount(Number(e.target.value))}
                            className="max-w-xs"
                        />
                        <p className="text-xs text-muted-foreground">The highest principal amount you are willing to lend in a single transaction.</p>
                    </div>
                    
                     <div className="space-y-2">
                        <Label htmlFor="late-fee">Late Fee (Fixed Amount, KES)</Label>
                        <Input
                            id="late-fee"
                            type="number"
                            value={lateFee}
                             onChange={(e) => setLateFee(Number(e.target.value))}
                            className="max-w-xs"
                            placeholder="e.g., 500"
                        />
                        <p className="text-xs text-muted-foreground">A flat fee applied to loans that are not paid on time.</p>
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={handleSave}>Save Settings</Button>
                </CardFooter>
            </Card>

            <Card>
                    <CardHeader>
                        <CardTitle>Borrower Requirements</CardTitle>
                        <CardDescription>Set automatic criteria for borrowers who can see your loan offers.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <Label className="text-base">Require KYC Verification</Label>
                                <p className="text-sm text-muted-foreground">
                                   Only show loan offers to borrowers with a verified government ID.
                                </p>
                            </div>
                            <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-4">
                             <div className="space-y-0.5">
                                <Label className="text-base">Require Minimum Sales History</Label>
                                <p className="text-sm text-muted-foreground">
                                  Borrower must have at least 3 months of sales on the platform.
                                </p>
                            </div>
                            <Switch />
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleSave}>Save Requirements</Button>
                    </CardFooter>
            </Card>
            <Alert variant="destructive">
                <Info className="h-4 w-4" />
                <AlertTitle>Heads Up!</AlertTitle>
                <AlertDescription>
                    These settings are for your personal reference and do not yet automatically apply to loans. You must still manually verify details. Full automation is coming soon.
                </AlertDescription>
            </Alert>
        </TabsContent>
        <TabsContent value="verification" className="mt-6">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><ShieldCheck/> Shylock Verification</CardTitle>
                    <CardDescription>Submit your profile for review to get a verified badge and enable loan issuance.</CardDescription>
                </CardHeader>
                <CardContent>
                    {shylockStatus === 'verified' ? (
                         <Alert variant="default" className="border-green-500 bg-green-50 text-green-800">
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                            <AlertTitle>You are Verified!</AlertTitle>
                            <AlertDescription>
                                Your Shylock account is verified. You have access to all features.
                            </AlertDescription>
                        </Alert>
                    ) : shylockStatus === 'pending' ? (
                         <Alert variant="default" className="border-blue-500 bg-blue-50 text-blue-800">
                            <Clock className="h-4 w-4 text-blue-500" />
                            <AlertTitle>Pending Review</AlertTitle>
                            <AlertDescription>
                                Your application is currently under review by our team. This usually takes 2-3 business days.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="lending-practices">Lending Practices & Terms</Label>
                                <Textarea
                                    id="lending-practices"
                                    placeholder="Briefly describe your approach to lending. For example: 'I offer short-term loans to verified sellers for inventory restocking. My typical loan term is 30 days with a 10% interest rate.'"
                                    className="min-h-[120px]"
                                    value={lendingPractices}
                                    onChange={(e) => setLendingPractices(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">This helps us ensure compliance and platform safety.</p>
                            </div>
                            <Button onClick={handleVerificationSubmit}>
                                <Send className="mr-2 h-4 w-4" />
                                Submit for Verification
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
