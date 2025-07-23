
'use client';

import * as React from 'react';
import type { User, LendingPackage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Banknote, HandCoins, Percent, Calendar, FileText, CheckCircle, Info } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useAuth } from '@/hooks/use-auth';

export default function LoansMarketplacePage() {
    const [allPackages, setAllPackages] = React.useState<LendingPackage[]>([]);
    const { user } = useAuth();
    const { toast } = useToast();
    const [applyingPackageId, setApplyingPackageId] = React.useState<string | null>(null);
    const [appliedPackageIds, setAppliedPackageIds] = React.useState<Set<string>>(new Set());

    const loadLendersAndPackages = React.useCallback(() => {
        try {
            const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            const shylocks = allUsers.filter(u => u.role === 'shylock' && u.kyc?.shylockStatus === 'verified' && u.lendingPackages && u.lendingPackages.length > 0);
            const packages = shylocks.flatMap(lender => lender.lendingPackages?.map(pkg => ({...pkg, lenderImage: lender.image, lenderName: lender.businessName || lender.name })) || []);
            setAllPackages(packages);
        } catch (error) {
            console.error("Failed to load lenders", error);
        }
    }, []);

    React.useEffect(() => {
        loadLendersAndPackages();
        
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key === 'users') {
                loadLendersAndPackages();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, [loadLendersAndPackages]);

    const handleApply = (pkg: LendingPackage) => {
        if (!user) {
            toast({ title: 'Please log in', description: 'You must be logged in to apply for a loan.', variant: 'destructive'});
            return;
        }

        setApplyingPackageId(null); // Close the dialog
        setAppliedPackageIds(prev => new Set(prev).add(pkg.id));

        // Simulate API call
        setTimeout(() => {
            toast({
                title: "Application Sent!",
                description: `Your request for the "${pkg.packageName}" has been sent to ${pkg.lenderName}.`,
            });
        }, 500);
    };

    return (
        <div className="bg-muted/40 min-h-screen">
            <section className="bg-card py-20">
                <div className="container mx-auto px-4 text-center">
                    <HandCoins className="mx-auto h-16 w-16 text-primary mb-4" />
                    <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
                        Loan Marketplace
                    </h1>
                    <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                        Find the right funding for your needs from trusted lenders on Shop Za Africa.
                    </p>
                </div>
            </section>
            
            <section className="py-16">
                <div className="container mx-auto px-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {allPackages.length > 0 ? (
                            allPackages.map((pkg) => {
                                const isApplied = appliedPackageIds.has(pkg.id);
                                return (
                                <Card key={pkg.id} className="flex flex-col">
                                    <CardHeader>
                                        <div className="flex items-center gap-3 mb-2">
                                            <Avatar>
                                                <AvatarImage src={pkg.lenderImage} />
                                                <AvatarFallback>{pkg.lenderName.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold text-sm">{pkg.lenderName}</p>
                                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                    <CheckCircle className="h-3 w-3 text-green-500"/>
                                                    <span>Verified Lender</span>
                                                </div>
                                            </div>
                                        </div>
                                        <CardTitle className="font-headline text-xl">{pkg.packageName}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 flex-grow">
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div className="flex items-start gap-2">
                                                <Banknote className="h-4 w-4 mt-1 text-muted-foreground" />
                                                <div>
                                                    <p className="text-muted-foreground">Amount</p>
                                                    <p className="font-semibold">KES {pkg.minAmount.toLocaleString()} - {pkg.maxAmount.toLocaleString()}</p>
                                                </div>
                                            </div>
                                             <div className="flex items-start gap-2">
                                                <Percent className="h-4 w-4 mt-1 text-muted-foreground" />
                                                <div>
                                                    <p className="text-muted-foreground">Interest Rate</p>
                                                    <p className="font-semibold">{pkg.interestRate}%</p>
                                                </div>
                                            </div>
                                             <div className="flex items-start gap-2">
                                                <Calendar className="h-4 w-4 mt-1 text-muted-foreground" />
                                                <div>
                                                    <p className="text-muted-foreground">Term</p>
                                                    <p className="font-semibold">{pkg.repaymentPeriodDays} days</p>
                                                </div>
                                            </div>
                                        </div>
                                         {pkg.description && (
                                            <div className="flex items-start gap-2">
                                                <FileText className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                                                <p className="text-xs text-muted-foreground">{pkg.description}</p>
                                            </div>
                                        )}
                                    </CardContent>
                                    <CardFooter>
                                        <Dialog onOpenChange={(isOpen) => !isOpen && setApplyingPackageId(null)}>
                                            <DialogTrigger asChild>
                                                <Button 
                                                    className="w-full" 
                                                    disabled={isApplied}
                                                    onClick={() => setApplyingPackageId(pkg.id)}
                                                >
                                                    {isApplied ? 'Application Sent' : 'Apply Now'}
                                                </Button>
                                            </DialogTrigger>
                                            {applyingPackageId === pkg.id && (
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Loan Application Agreement</DialogTitle>
                                                        <DialogDescription>
                                                            Please read and agree to the terms before applying for this loan.
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="py-4 space-y-4">
                                                        <Alert>
                                                            <Info className="h-4 w-4" />
                                                            <AlertTitle>Loan Details</AlertTitle>
                                                            <AlertDescription>
                                                                You are applying for the <strong>{pkg.packageName}</strong> from <strong>{pkg.lenderName}</strong>.
                                                            </AlertDescription>
                                                        </Alert>
                                                        <div className="max-h-48 overflow-y-auto p-4 border rounded-md text-sm space-y-2">
                                                            <h4 className="font-semibold">Key Terms:</h4>
                                                            <p>By clicking "Agree & Submit", you acknowledge and agree to the interest rate of <strong>{pkg.interestRate}%</strong> and a repayment period of <strong>{pkg.repaymentPeriodDays} days</strong> upon approval.</p>
                                                            <p>Failure to repay the loan by the due date may result in late fees and a negative impact on your platform credit score.</p>
                                                            <p>All transactions are final. For full details, please review our <Link href="/terms#lending-policy" className="underline">full Lending & Borrowing Policy</Link>.</p>
                                                        </div>
                                                    </div>
                                                    <DialogFooter>
                                                        <Button variant="ghost" onClick={() => setApplyingPackageId(null)}>Cancel</Button>
                                                        <Button onClick={() => handleApply(pkg)}>Agree & Submit Application</Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            )}
                                        </Dialog>
                                    </CardFooter>
                                </Card>
                                )
                            })
                        ) : (
                             <div className="col-span-full text-center py-20">
                                <HandCoins className="mx-auto h-24 w-24 text-muted-foreground" />
                                <h2 className="mt-4 text-2xl font-bold font-headline">No Loan Packages Available</h2>
                                <p className="mt-2 text-muted-foreground">There are currently no lenders offering loans. Please check back later.</p>
                             </div>
                        )}
                     </div>
                </div>
            </section>
        </div>
    );
}
