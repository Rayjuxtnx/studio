'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/use-cart';
import Image from 'next/image';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Smartphone } from 'lucide-react';
import { useOrders } from '@/hooks/use-orders';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Order } from '@/lib/types';

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { toast } = useToast();
  const router = useRouter();

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = 500; // Example shipping fee
  const total = subtotal + shippingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast({
        title: 'Your cart is empty',
        description: 'Please add items to your cart before checking out.',
        variant: 'destructive',
      });
      return;
    }

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      items: items,
      subtotal: subtotal,
      status: 'Pending',
    };

    addOrder(newOrder);

    toast({
      title: 'Thank you for your order!',
      description: `Your order #${newOrder.id} has been placed.`,
    });
    
    clearCart();
    router.push('/dashboard/orders');
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-headline text-center mb-8">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Shipping Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first-name">First Name</Label>
                  <Input id="first-name" placeholder="John" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">Last Name</Label>
                  <Input id="last-name" placeholder="Doe" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" placeholder="123 Main St" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" placeholder="Nairobi" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" placeholder="Kenya" required />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="font-headline">Payment Method</CardTitle>
              <CardDescription>All transactions are secure and encrypted.</CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup defaultValue="mobile_money" className="space-y-4">
                <Label className="flex items-center space-x-3 rounded-md border p-4 cursor-pointer">
                  <RadioGroupItem value="mobile_money" id="mobile_money" />
                  <Smartphone className="h-6 w-6 text-primary" />
                  <span className="font-medium">Mobile Money (M-Pesa, etc.)</span>
                </Label>
                <Label className="flex items-center space-x-3 rounded-md border p-4 cursor-pointer">
                  <RadioGroupItem value="card" id="card" />
                  <CreditCard className="h-6 w-6 text-primary" />
                  <span className="font-medium">Credit/Debit Card</span>
                </Label>
              </RadioGroup>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 rounded-md overflow-hidden">
                      <Image src={product.image} alt={product.name} fill className="object-cover" />
                    </div>
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {quantity}</p>
                    </div>
                  </div>
                  <p>KES {(product.price * quantity).toLocaleString()}</p>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between">
                <p>Subtotal</p>
                <p>KES {subtotal.toLocaleString()}</p>
              </div>
              <div className="flex justify-between">
                <p>Shipping</p>
                <p>KES {shippingFee.toLocaleString()}</p>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <p>Total</p>
                <p>KES {total.toLocaleString()}</p>
              </div>
              <Button type="submit" size="lg" className="w-full">
                Pay KES {total.toLocaleString()}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
