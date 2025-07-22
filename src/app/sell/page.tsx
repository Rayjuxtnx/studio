
'use client';

import { AddProductForm } from './add-product-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Rocket, ShieldCheck, BarChart, Gem, Truck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { addDays, isAfter } from 'date-fns';
import Link from 'next/link';

export default function SellPage() {
  const { user, updateUser } = useAuth();

  const handlePayment = () => {
    // In a real app, this would trigger a payment flow.
    // For this demo, we'll just update the user's status.
    const newEndDate = addDays(new Date(), 30);
    updateUser({ subscriptionEndDate: newEndDate.toISOString() });
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }
  
  const isSubscribed = user.subscriptionEndDate && isAfter(new Date(user.subscriptionEndDate), new Date());

  // If the user hasn't paid or subscription is expired, show the payment gateway.
  if (!isSubscribed) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <Gem className="mx-auto h-12 w-12 text-primary mb-4" />
              <CardTitle className="font-headline text-3xl">Activate Your Seller Account</CardTitle>
              <CardDescription>
                A monthly subscription keeps your account active and gives you access to powerful seller tools.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 text-sm text-muted-foreground">
                <div className="flex items-start gap-4">
                  <ShieldCheck className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-foreground">Site Maintenance & Security</h4>
                    <p>Your fee helps us keep the platform secure, fast, and reliable for you and your customers.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Rocket className="h-5 w-5 text-blue-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-foreground">Enhanced SEO</h4>
                    <p>We'll optimize your product listings to rank higher in search engines, bringing more buyers to your store.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <BarChart className="h-5 w-5 text-purple-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-foreground">Product Analytics</h4>
                    <p>Get insights into your product performance, view counts, and sales trends to grow your business.</p>
                  </div>
                </div>
              </div>
              <Button size="lg" className="w-full" onClick={handlePayment}>
                Pay KES 500 / month
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  // If the user has paid, show the product form.
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-4 justify-end mb-6">
            <Button variant="outline" asChild>
                <Link href="/sell/service">
                    <Truck className="mr-2 h-4 w-4" />
                    List a Service Instead
                </Link>
            </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">List a New Product</CardTitle>
            <CardDescription>Fill in the details below. Use our AI assistant to craft the perfect product description!</CardDescription>
          </CardHeader>
          <CardContent>
            <AddProductForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
