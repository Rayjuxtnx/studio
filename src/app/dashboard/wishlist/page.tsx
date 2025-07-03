
'use client';

import { useWishlist } from '@/hooks/use-wishlist';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

export default function WishlistPage() {
  const { items, removeItem } = useWishlist();
  const { addItem: addToCart } = useCart();
  const { toast } = useToast();

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <Heart className="mx-auto h-24 w-24 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-bold font-headline">Your Wishlist is Empty</h1>
        <p className="mt-2 text-muted-foreground">
          You haven&apos;t saved any items yet. Add your favorites to your wishlist!
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Discover Products</Link>
        </Button>
      </div>
    );
  }

  const handleAddToCart = (product: any) => {
    addToCart(product);
    toast({
      title: 'Added to cart!',
      description: `"${product.name}" has been moved to your cart.`,
    });
    removeItem(product.id);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((product) => (
          <Card key={product.id} className="w-full overflow-hidden flex flex-col">
            <CardHeader className="p-0">
              <div className="aspect-square relative">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-cover"
                  data-ai-hint={product['data-ai-hint']}
                />
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow">
              <CardTitle className="text-lg font-headline font-semibold mb-2 line-clamp-2">
                {product.name}
              </CardTitle>
              <p className="text-muted-foreground text-sm">{product.category}</p>
            </CardContent>
            <CardFooter className="p-4 pt-0 flex flex-col gap-2 items-stretch">
                <p className="text-xl self-start font-bold font-headline text-foreground">
                    KES {product.price.toLocaleString()}
                </p>
                <div className="flex gap-2 w-full">
                    <Button onClick={() => handleAddToCart(product)} className="w-full">
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Add to Cart
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => removeItem(product.id)}>
                        <Heart className="h-5 w-5 text-destructive fill-destructive" />
                    </Button>
                </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
