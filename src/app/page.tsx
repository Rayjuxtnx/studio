
'use client';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product } from '@/lib/types';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Building, Briefcase, Handshake, Gem, Truck, CreditCard, Shirt, Laptop, Carrot, Paintbrush, Home as HomeIcon } from 'lucide-react';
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

       <section id="explore-city" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Explore the City</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow flex flex-col">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <Handshake className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline text-center">Services & Freelancers</CardTitle>
                <CardDescription className="text-center">From salons to software developers, hire trusted professionals and freelancers for any job.</CardDescription>
              </CardHeader>
               <CardFooter className="mt-auto">
                 <Button asChild className="w-full">
                    <Link href="/services">Browse Services</Link>
                </Button>
              </CardFooter>
            </Card>
            <Card className="hover:shadow-lg transition-shadow flex flex-col">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <Building className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline text-center">Housing & Transport</CardTitle>
                <CardDescription className="text-center">Find your next home, book a ride, or pay for public transport, all in one place.</CardDescription>
              </CardHeader>
               <CardFooter className="mt-auto">
                <Button className="w-full" onClick={handleComingSoon('Housing & Transport')}>Coming Soon</Button>
              </CardFooter>
            </Card>
            <Card className="hover:shadow-lg transition-shadow flex flex-col">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <Briefcase className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline text-center">Opportunities</CardTitle>
                <CardDescription className="text-center">Access a continent-wide network of jobs, investments, and business partnerships.</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto">
                <Button className="w-full" onClick={handleComingSoon('Opportunities')}>Coming Soon</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      <section id="shop-by-category" className="py-16 bg-card">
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
          <div className="text-center mt-12">
            <Button size="lg" variant="outline">
                <Link href="#">See All Products</Link>
            </Button>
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

    