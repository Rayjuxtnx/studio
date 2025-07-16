
'use client';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product } from '@/lib/types';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Briefcase, Gem, Truck, CreditCard, Shirt, Laptop, Carrot, Paintbrush, Home as HomeIcon, Hammer, HeartPulse } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const { products } = useProducts();
  const { toast } = useToast();
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const topOnMarket = React.useMemo(() => {
    if (!isClient) return [];
    return [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
  }, [products, isClient]);

  const newArrivals = React.useMemo(() => {
    if (!isClient) return [];
    // Assuming newest products are at the start of the array
    return products.slice(0, 4);
  }, [products, isClient]);

  const artAndHome = React.useMemo(() => {
    if (!isClient) return [];
    return products.filter(p => p.category === 'Art' || p.category === 'Home Decor').slice(0, 4);
  }, [products, isClient]);

  const productCategories = [
    { name: 'Fashion', icon: Shirt },
    { name: 'Electronics', icon: Laptop },
    { name: 'Groceries', icon: Carrot },
    { name: 'Jewelry', icon: Gem },
    { name: 'Art', icon: Paintbrush },
    { name: 'Home Decor', icon: HomeIcon },
  ];
  
  const serviceCategories = [
    { name: 'Home Repair', icon: Hammer, description: 'Plumbers, electricians, handymen, and more.' },
    { name: 'Wellness', icon: HeartPulse, description: 'Salons, spas, fitness trainers, and therapists.' },
    { name: 'Professional', icon: Briefcase, description: 'Lawyers, accountants, and business consultants.' },
  ];

  if (!isClient) {
    // You can return a loading state or skeletons here if you prefer
    return null;
  }
  
  const handleComingSoon = (feature: string) => () => {
    toast({
        title: "Coming Soon!",
        description: `The ${feature} feature is currently under construction. Check back soon!`,
    });
  }

  return (
    <>
      <section className="bg-card py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            Africa's Digital City for Everything
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Buy, Sell, Book, Work, and Pay – all in one place. Your gateway to African commerce, services, and opportunities.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/sell">
                <Gem className="mr-2 h-5 w-5" />
                Start Selling
              </Link>
            </Button>
            <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
               <Link href="/services">
                 <Truck className="mr-2 h-5 w-5" />
                 Browse Services
               </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
               <Link href="/dashboard/virtualpay">
                 <CreditCard className="mr-2 h-5 w-5" />
                 Top Up Wallet
               </Link>
            </Button>
          </div>
        </div>
      </section>

       <section id="shop-by-category" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {productCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Link href="#" key={category.name} className="group">
                  <Card className="text-center hover:bg-primary/5 hover:border-primary/20 transition-colors">
                    <CardContent className="p-6">
                      <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Icon className="h-8 w-8" />
                      </div>
                      <h3 className="font-headline font-semibold">{category.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
           <div className="text-center mt-12">
            <Button size="lg" variant="outline" asChild>
                <Link href="#">See All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="services" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Find & Book Trusted Services</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Discover top-rated professionals for any task, from home repairs to business consulting.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {serviceCategories.map((category) => {
                const Icon = category.icon;
                return (
                    <Card key={category.name} className="flex flex-col text-center items-center">
                        <CardHeader>
                            <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                                <Icon className="h-8 w-8" />
                            </div>
                            <CardTitle className="font-headline">{category.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{category.description}</CardDescription>
                        </CardContent>
                        <CardFooter className="mt-auto">
                            <Button variant="secondary" asChild>
                                <Link href="/services">Browse {category.name}</Link>
                            </Button>
                        </CardFooter>
                    </Card>
                )
            })}
          </div>
           <div className="text-center">
                <Button size="lg" onClick={handleComingSoon('Listing your service')}>
                    Become a Service Provider
                </Button>
            </div>
        </div>
      </section>

      <section id="marketplace" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Top on The Market</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {topOnMarket.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      
      <section id="new-arrivals" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">New Arrivals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Art & Home Decor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {artAndHome.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
