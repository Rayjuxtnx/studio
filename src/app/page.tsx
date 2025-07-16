'use client';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product } from '@/lib/types';

export default function Home() {
  const { products } = useProducts();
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

  if (!isClient) {
    // You can return a loading state or skeletons here if you prefer
    return null;
  }

  return (
    <>
      <section className="bg-card py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            The Heart of African Commerce
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Discover authentic products from sellers across the continent. Your one-stop marketplace for African creativity and craftsmanship.
          </p>
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
            <Link href="#new-arrivals">Start Exploring</Link>
          </Button>
        </div>
      </section>

      <section id="top-on-market" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Top on The Market</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {topOnMarket.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      
      <section id="new-arrivals" className="bg-card py-16">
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
