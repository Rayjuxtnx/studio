'use client';

import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Trash2, ShoppingBag, ImageOff } from 'lucide-react';
import Link from 'next/link';
import { useDataSaver } from '@/hooks/use-data-saver';

export default function CartPage() {
  const { items, updateItemQuantity, removeItem, clearCart } = useCart();
  const { isDataSaver } = useDataSaver();
  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-24 w-24 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-headline font-bold">Your Cart is Empty</h1>
        <p className="mt-2 text-muted-foreground">Looks like you haven&apos;t added anything to your cart yet.</p>
        <Button asChild className="mt-6">
          <Link href="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-headline mb-8">Your Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }) => (
            <Card key={product.id} className="flex items-center p-4">
              <div className="relative h-24 w-24 rounded-md overflow-hidden bg-muted">
                {isDataSaver ? (
                    <div className="flex h-full w-full items-center justify-center">
                        <ImageOff className="h-8 w-8 text-muted-foreground" />
                    </div>
                ) : (
                    <Image src={product.image} alt={product.name} fill className="object-cover" />
                )}
              </div>
              <div className="ml-4 flex-grow">
                <h2 className="font-semibold font-headline">{product.name}</h2>
                <p className="text-sm text-muted-foreground">KES {product.price.toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => updateItemQuantity(product.id, parseInt(e.target.value, 10) || 1)}
                  className="w-20 text-center"
                  aria-label="Quantity"
                />
                <Button variant="ghost" size="icon" onClick={() => removeItem(product.id)}>
                  <Trash2 className="h-5 w-5 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold">KES {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              <Button size="lg" className="w-full" asChild>
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>
              <Button variant="outline" className="w-full" onClick={clearCart}>
                Clear Cart
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
