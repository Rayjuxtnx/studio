'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type Product } from '@/lib/types';
import { ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useWishlist } from '@/hooks/use-wishlist';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlist();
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

  return (
    <Card className="w-full overflow-hidden flex flex-col transition-all hover:shadow-lg">
       <CardHeader className="p-0 relative">
        <div className="aspect-square">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint={product['data-ai-hint']}
          />
        </div>
         <Button 
            size="icon" 
            variant="secondary" 
            className="absolute top-2 right-2 rounded-full h-9 w-9 bg-background/70 hover:bg-background"
            onClick={handleWishlistClick}
            aria-label="Add to wishlist"
          >
           <Heart className={cn("h-5 w-5 text-foreground/80 transition-all", inWishlist && "fill-red-500 text-red-500")} />
         </Button>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-headline font-semibold mb-2 line-clamp-2">{product.name}</CardTitle>
        <p className="text-muted-foreground text-sm">{product.category}</p>
        {product.sellerName && <p className="text-xs text-muted-foreground mt-1">By {product.sellerName}</p>}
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
