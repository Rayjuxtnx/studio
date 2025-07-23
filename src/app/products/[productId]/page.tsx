
'use client';

import * as React from 'react';
import { useParams, notFound } from 'next/navigation';
import { useProducts } from '@/hooks/use-products';
import { useCart } from '@/hooks/use-cart';
import type { Product, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, MessageSquare, Share2, ShoppingCart, Star, User as UserIcon } from 'lucide-react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function ProductDetailPage() {
    const { productId } = useParams() as { productId: string };
    const [product, setProduct] = React.useState<Product | null>(null);
    const [seller, setSeller] = React.useState<User | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const { addItem: addToCart } = useCart();
    const { toast } = useToast();

    React.useEffect(() => {
        if (productId) {
            try {
                const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
                const foundProduct = allProducts.find(p => p.id === productId);
                
                if (foundProduct) {
                    setProduct(foundProduct);
                    const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
                    const foundSeller = allUsers.find(u => u.id === foundProduct.sellerId);
                    setSeller(foundSeller || null);
                } else {
                    setProduct(null);
                }
            } catch (e) {
                console.error("Failed to load product data", e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [productId]);

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-12">
                <div className="grid md:grid-cols-2 gap-12">
                    <Skeleton className="w-full aspect-square" />
                    <div className="space-y-6">
                        <Skeleton className="h-10 w-3/4" />
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                </div>
            </div>
        );
    }
    
    if (!product) {
        notFound();
    }

    const renderStars = () => {
        const stars = [];
        const rating = product.rating || 0;
        for (let i = 1; i <= 5; i++) {
            stars.push(<Star key={i} className={`h-5 w-5 ${i <= rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />);
        }
        return <div className="flex items-center gap-1">{stars}</div>;
    };

    const handleAddToCart = () => {
        addToCart(product);
        toast({
            title: "Added to cart!",
            description: `"${product.name}" has been added to your cart.`
        });
    };

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid md:grid-cols-2 gap-12 items-start">
                <div className="relative w-full aspect-square rounded-lg overflow-hidden shadow-lg bg-muted">
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        data-ai-hint={product['data-ai-hint']}
                    />
                </div>
                <div className="space-y-6">
                    <div>
                        <Badge variant="secondary" className="mb-2">{product.category}</Badge>
                        <h1 className="text-3xl lg:text-4xl font-bold font-headline">{product.name}</h1>
                        <p className="text-3xl font-bold font-headline mt-2">KES {product.price.toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        {renderStars()}
                        <span className="text-sm text-muted-foreground">({product.reviewCount || 0} reviews)</span>
                    </div>

                    <p className="text-muted-foreground">{product.description}</p>
                    
                    <Card>
                        <CardHeader className="flex flex-row items-center gap-4">
                             <Link href={`/seller/${product.sellerId}`}>
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={seller?.image || undefined} />
                                    <AvatarFallback><UserIcon /></AvatarFallback>
                                </Avatar>
                            </Link>
                            <div>
                                <CardTitle className="text-base">Sold By</CardTitle>
                                <CardDescription>
                                    <Link href={`/seller/${product.sellerId}`} className="hover:underline font-semibold text-foreground">{seller?.businessName || seller?.name}</Link>
                                </CardDescription>
                            </div>
                        </CardHeader>
                    </Card>

                    <div className="flex flex-col sm:flex-row gap-2">
                        <Button size="lg" className="flex-1" onClick={handleAddToCart}>
                            <ShoppingCart className="mr-2 h-5 w-5" />
                            Add to Cart
                        </Button>
                        <Button size="lg" variant="outline" className="flex-1">
                            <Heart className="mr-2 h-5 w-5" />
                            Add to Wishlist
                        </Button>
                    </div>
                     <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="text-muted-foreground">
                            <Share2 className="mr-2 h-4 w-4" /> Share
                        </Button>
                         <Button variant="ghost" size="sm" className="text-muted-foreground">
                            <MessageSquare className="mr-2 h-4 w-4" /> Ask a Question
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
