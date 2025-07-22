
'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type Product } from '@/lib/types';
import { ShoppingCart, Heart, Star, ImageOff, User } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useWishlist } from '@/hooks/use-wishlist';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useDataSaver } from '@/hooks/use-data-saver';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface ProductCardProps {
  product: Product & { isNew?: boolean };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlist();
  const { isDataSaver } = useDataSaver();
  const { toast } = useToast();

  const handleAddToCart = () => {
    addToCart(product);
    toast({
      title: "Added to cart!",
      description: `"${product.name}" has been added to your cart.`,
    });
  };

  const handleWishlistClick = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };
  
  const inWishlist = isInWishlist(product.id);

  const renderStars = () => {
    const stars = [];
    const rating = product.rating || 0;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={cn(
            "h-4 w-4",
            i <= rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"
          )}
        />
      );
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  return (
    <Card className="w-full overflow-hidden flex flex-col transition-all hover:shadow-lg group">
       <CardHeader className="p-0 relative">
        <div className="aspect-square bg-muted">
            {isDataSaver ? (
                <div className="w-full h-full flex items-center justify-center">
                    <ImageOff className="h-10 w-10 text-muted-foreground" />
                </div>
            ) : (
                <Link href={`/products/${product.id}`} className="block w-full h-full">
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={product['data-ai-hint']}
                    />
                </Link>
            )}
        </div>
        <div className="absolute top-2 right-2">
            <Button 
                size="icon" 
                variant="secondary" 
                className="rounded-full h-9 w-9 bg-background/70 hover:bg-background"
                onClick={handleWishlistClick}
                aria-label="Add to wishlist"
            >
            <Heart className={cn("h-5 w-5 text-foreground/80 transition-all", inWishlist && "fill-red-500 text-red-500")} />
            </Button>
        </div>
        <div className="absolute top-2 left-2 flex flex-col gap-2">
            {product.isNew && (
                <Badge className="bg-primary/80 backdrop-blur-sm">New!</Badge>
            )}
            {product.rating && product.rating >= 4.8 && (
                <Badge className="bg-amber-400 text-amber-900 hover:bg-amber-400/90">⭐ Highest Rated</Badge>
            )}
            {product.reviewCount && product.reviewCount > 150 && (
                 <Badge variant="destructive">🔥 Top Seller</Badge>
            )}
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Link href={`/products/${product.id}`}><CardTitle className="text-lg font-headline font-semibold mb-2 line-clamp-2 hover:text-primary transition-colors">{product.name}</CardTitle></Link>
        <p className="text-muted-foreground text-sm">{product.category}</p>
        
        <Link href={`/seller/${product.sellerId}`} className="group/seller flex items-center gap-2 mt-2 w-fit">
            <Avatar className="h-6 w-6">
                <AvatarImage src={product.sellerImage} />
                <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
            </Avatar>
            <p className="text-xs text-muted-foreground group-hover/seller:text-primary transition-colors cursor-pointer">
                By {product.sellerName}
            </p>
        </Link>
       
        {product.rating && (
            <div className="flex items-center gap-2 mt-2">
                {renderStars()}
                <span className="text-xs text-muted-foreground">({product.reviewCount || 0})</span>
            </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
        <div className="flex flex-col items-start">
            <p className="text-xl font-bold font-headline text-foreground">
            KES {product.price.toLocaleString()}
            </p>
            {product.negotiable && (
                <Badge variant="secondary" className="mt-1">Negotiable</Badge>
            )}
        </div>
        <Button size="icon" variant="outline" onClick={handleAddToCart} aria-label="Add to cart">
          <ShoppingCart className="h-5 w-5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
