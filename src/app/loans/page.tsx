
'use client';

import * as React from 'react';
import type { User, LendingPackage, LoanRequest } from '@/lib/types';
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
    const [isLoading, setIsLoading] = React.useState(true);

    const loadLendersAndPackages = React.useCallback(() => {
        setIsLoading(true);
        try {
            const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            // FIX: Relax filter to show all shylocks, not just verified ones.
            const shylocks = allUsers.filter(u => u.role === 'shylock' && u.lendingPackages && u.lendingPackages.length > 0);
            
            const packages = shylocks.flatMap(lender => 
                lender.lendingPackages?.map(pkg => ({
                    ...pkg, 
                    lenderId: lender.id, // Ensure lenderId is passed
                    lenderImage: lender.image, 
                    lenderName: lender.businessName || lender.name,
                    lenderIsVerified: lender.kyc?.shylockStatus === 'verified',
                })) || []
            );
            
            setAllPackages(packages);
        } catch (error) {
            console.error("Failed to load lenders", error);
            toast({ title: "Error", description: "Could not load loan packages.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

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
                        {isLoading ? (
                            [...Array(3)].map((_, i) => (
                                <Card key={i} className="flex flex-col">
                                    <CardHeader><div className="h-6 bg-muted rounded w-3/4"></div></CardHeader>
                                    <CardContent className="space-y-4 flex-grow"><div className="h-4 bg-muted rounded w-full"></div><div className="h-4 bg-muted rounded w-5/6"></div></CardContent>
                                    <CardFooter><div className="h-10 bg-muted rounded w-full"></div></CardFooter>
                                </Card>
                            ))
                        ) : allPackages.length > 0 ? (
                            allPackages.map((pkg) => (
                                <Card key={pkg.id} className="flex flex-col">
                                    <CardHeader>
                                        <Link href={`/seller/${pkg.lenderId}`} className="flex items-center gap-3 mb-2 w-fit">
                                            <Avatar>
                                                <AvatarImage src={pkg.lenderImage} />
                                                <AvatarFallback>{pkg.lenderName.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold text-sm">{pkg.lenderName}</p>
                                                {(pkg as any).lenderIsVerified && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <CheckCircle className="h-3 w-3 text-green-500"/>
                                                        <span>Verified Lender</span>
                                                    </div>
                                                )}
                                            </div>
                                        </Link>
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
                                        <Button className="w-full" asChild>
                                           <Link href={`/loans/${pkg.lenderId}`}>Apply Now</Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                                )
                            )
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
