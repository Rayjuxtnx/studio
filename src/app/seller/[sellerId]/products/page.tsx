
'use client';

import * as React from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product-card';
import type { Product, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Store, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function SellerProductsPage() {
    const { sellerId } = useParams() as { sellerId: string };
    const { products } = useProducts();
    const [seller, setSeller] = React.useState<User | null>(null);
    const [sellerProducts, setSellerProducts] = React.useState<Product[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        if (sellerId) {
            try {
                const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
                const foundSeller = allUsers.find(u => u.id === sellerId);
                setSeller(foundSeller || null);

                if (foundSeller && foundSeller.status !== 'frozen') {
                    const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
                    const filteredProducts = allProducts.filter(p => p.sellerId === sellerId && p.status === 'Active');
                    setSellerProducts(filteredProducts);
                } else {
                    setSellerProducts([]);
                }
            } catch (e) {
                console.error("Failed to parse data from localStorage", e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [sellerId]);

    if (isLoading) {
        return (
             <div className="container mx-auto px-4 py-12">
                <Skeleton className="h-10 w-48 mb-8" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="space-y-2">
                           <Skeleton className="aspect-square w-full" />
                           <Skeleton className="h-6 w-3/4" />
                           <Skeleton className="h-8 w-1/2" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    
    if (!seller) {
        notFound();
    }
    
    return (
        <div className="container mx-auto px-4 py-12">
            <Button variant="ghost" asChild className="mb-8">
                <Link href={`/seller/${sellerId}`}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Profile
                </Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline mb-8">
                Products & Services from {seller.businessName || seller.name}
            </h1>
             {sellerProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {sellerProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <Store className="mx-auto h-16 w-16 text-muted-foreground" />
                    <h3 className="mt-4 text-xl font-semibold">No Active Products</h3>
                    <p className="mt-1 text-muted-foreground">
                        {seller.status === 'frozen'
                            ? "This user's products are not available at this time."
                            : `${seller.businessName || seller.name} hasn't listed any active products yet.`
                        }
                    </p>
                </div>
            )}
        </div>
    )
}
