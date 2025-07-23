
'use client';

import * as React from 'react';
import type { User, LendingPackage } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Banknote, HandCoins, Percent, Calendar, FileText, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function LoansMarketplacePage() {
    const [allPackages, setAllPackages] = React.useState<LendingPackage[]>([]);
    const { toast } = useToast();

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
        toast({
            title: "Application Sent!",
            description: `Your request for the "${pkg.packageName}" has been sent to ${pkg.lenderName}.`,
        });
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
                            allPackages.map((pkg) => (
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
                                        <Button className="w-full" onClick={() => handleApply(pkg)}>Apply Now</Button>
                                    </CardFooter>
                                </Card>
                            ))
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
