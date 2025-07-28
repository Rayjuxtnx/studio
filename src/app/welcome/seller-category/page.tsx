
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { SellerCategory } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Building2, Car, Home, Landmark, Package, Wrench, HandCoins, Truck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { sellerCategories } from '@/lib/placeholder-data';



export default function SellerCategoryPage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const [selectedCategory, setSelectedCategory] = React.useState<SellerCategory | null>(null);

    React.useEffect(() => {
        // Redirect if not logged in or not a seller
        if (!user || user.role !== 'seller') {
            router.replace('/login');
        }
    }, [user, router]);
    
    const handleContinue = () => {
        if (!selectedCategory) {
            toast({
                title: 'No Category Selected',
                description: 'Please select a category that best describes your business.',
                variant: 'destructive',
            });
            return;
        }

        updateUser({ sellerCategory: selectedCategory });

        toast({
            title: 'Category Saved!',
            description: `You are now set up as a ${selectedCategory}.`,
        });

        router.push('/welcome/profile');
    };
    
     const handleSkip = () => {
        router.push('/welcome/profile');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">What are you planning to sell or offer?</CardTitle>
                    <CardDescription>
                        Choose a category for your business. This will help us tailor your dashboard and tools.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <RadioGroup 
                        value={selectedCategory || ''}
                        onValueChange={(value) => setSelectedCategory(value as SellerCategory)}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        {sellerCategories.map((category) => {
                            const Icon = category.icon;
                            return (
                                <Label 
                                    key={category.value} 
                                    htmlFor={category.value}
                                    className={cn(
                                        "flex items-start space-x-4 rounded-md border p-4 cursor-pointer transition-all hover:bg-accent/50",
                                        selectedCategory === category.value && "border-primary ring-2 ring-primary bg-accent/50"
                                    )}
                                >
                                    <RadioGroupItem value={category.value} id={category.value} className="mt-1" />
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Icon className="h-5 w-5 text-primary" />
                                            <span className="font-bold text-base">{category.label}</span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{category.description}</p>
                                        <p className="text-xs text-muted-foreground">E.g., {category.example}</p>
                                    </div>
                                </Label>
                            )
                        })}
                    </RadioGroup>
                    
                    <div className="flex flex-col sm:flex-row gap-2 mt-6">
                         <Button onClick={handleContinue} className="flex-1" disabled={!selectedCategory}>
                            Continue
                        </Button>
                        <Button onClick={handleSkip} variant="outline" className="flex-1">
                            Skip For Now
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
