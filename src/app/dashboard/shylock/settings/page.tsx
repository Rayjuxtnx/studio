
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
import { Percent, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function ShylockSettingsPage() {
    const { toast } = useToast();
    const [defaultInterestRate, setDefaultInterestRate] = React.useState(10);
    const [maxLendingAmount, setMaxLendingAmount] = React.useState(100000);
    const [lateFee, setLateFee] = React.useState(5);

    const handleSave = () => {
        toast({
            title: "Settings Saved",
            description: "Your lending settings have been updated.",
        });
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Lending Settings</h1>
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
    </div>
  );
}
