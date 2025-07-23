
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import type { LendingPackage } from '@/lib/types';
import { useRouter } from 'next/navigation';

export default function CreateLendingPackagePage() {
    const { toast } = useToast();
    const { user, updateUser } = useAuth();
    const router = useRouter();

    const [packageName, setPackageName] = React.useState('');
    const [minAmount, setMinAmount] = React.useState('');
    const [maxAmount, setMaxAmount] = React.useState('');
    const [interestRate, setInterestRate] = React.useState('');
    const [repaymentPeriod, setRepaymentPeriod] = React.useState('');
    const [description, setDescription] = React.useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!user) {
            toast({ title: "Error", description: "You must be logged in.", variant: 'destructive'});
            return;
        }

        if (!packageName || !minAmount || !maxAmount || !interestRate || !repaymentPeriod) {
             toast({ title: "Missing fields", description: "Please fill out all required fields.", variant: 'destructive'});
             return;
        }

        const newPackage: LendingPackage = {
            id: `pkg_${Date.now()}`,
            lenderId: user.id,
            lenderName: user.businessName || user.name,
            lenderImage: user.image,
            packageName,
            minAmount: parseFloat(minAmount),
            maxAmount: parseFloat(maxAmount),
            interestRate: parseFloat(interestRate),
            repaymentPeriodDays: parseInt(repaymentPeriod),
            description,
            createdAt: new Date().toISOString(),
        };

        const updatedLendingPackages = [...(user.lendingPackages || []), newPackage];
        updateUser({ lendingPackages: updatedLendingPackages });
        
        toast({
            title: "Package Created!",
            description: "Your new lending package is now visible to borrowers.",
        });

        router.push('/dashboard/shylock');
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Create Lending Package</h1>
       <Card>
            <CardHeader>
                <CardTitle>New Loan Package Details</CardTitle>
                <CardDescription>Define a reusable loan template to offer to borrowers. This makes it faster to approve common loan types.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="package-name">Package Name</Label>
                        <Input id="package-name" placeholder="e.g., Small Business Starter Loan" value={packageName} onChange={(e) => setPackageName(e.target.value)} required />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="min-amount">Min. Loan Amount (KES)</Label>
                            <Input id="min-amount" type="number" placeholder="e.g., 5000" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="max-amount">Max. Loan Amount (KES)</Label>
                            <Input id="max-amount" type="number" placeholder="e.g., 50000" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} required />
                        </div>
                    </div>
                    
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="interest-rate">Interest Rate (%)</Label>
                            <Input id="interest-rate" type="number" placeholder="e.g., 10" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="repayment-period">Repayment Period</Label>
                            <Select onValueChange={setRepaymentPeriod} value={repaymentPeriod} required>
                                <SelectTrigger id="repayment-period">
                                    <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7">7 Days</SelectItem>
                                    <SelectItem value="14">14 Days</SelectItem>
                                    <SelectItem value="30">30 Days</SelectItem>
                                    <SelectItem value="60">60 Days</SelectItem>
                                    <SelectItem value="90">90 Days</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="package-description">Description</Label>
                        <Textarea id="package-description" placeholder="Describe this loan package and its ideal borrower (e.g., 'Perfect for sellers needing to restock inventory quickly. Requires 3 months of sales history.')" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>

                    <Button type="submit">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Save Package
                    </Button>
                </form>
            </CardContent>
       </Card>
    </div>
  );
}
