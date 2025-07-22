
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/use-cart';
import Image from 'next/image';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Smartphone, HandCoins, Wallet, ImageOff } from 'lucide-react';
import { useOrders } from '@/hooks/use-orders';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Order, UserLoan } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { addDays, format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { useDataSaver } from '@/hooks/use-data-saver';

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { user, updateUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { isDataSaver } = useDataSaver();
  const [paymentMethod, setPaymentMethod] = React.useState<'card' | 'mobile_money' | 'loan' | 'virtual'>('mobile_money');
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    // This effect runs only on the client, after the initial render.
    setIsMounted(true);
  }, []);

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = 500; // Example shipping fee
  const total = subtotal + shippingFee;

  const LOAN_INTEREST_RATE = 0.10; // 10%
  const loanRepaymentAmount = total * (1 + LOAN_INTEREST_RATE);
  const loanDueDate = addDays(new Date(), 30); // This will be different on server and client, but we gate its display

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

    if (!user) {
        toast({ title: 'Not logged in', description: 'You must be logged in to check out.', variant: 'destructive' });
        router.push('/login');
        return;
    }
    
    if (paymentMethod === 'virtual') {
      if ((user.walletBalance || 0) < total) {
        toast({
          title: 'Insufficient Funds',
          description: 'Your VirtualPay balance is too low. Please top up or choose another payment method.',
          variant: 'destructive',
        });
        return;
      }
      const newBalance = (user.walletBalance || 0) - total;
      updateUser({ walletBalance: newBalance });
    }

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      items: items,
      subtotal: subtotal,
      status: 'Pending',
      paymentMethod: paymentMethod,
      buyerId: user.id,
      buyerName: user.name,
    };

    if (paymentMethod === 'loan') {
        const newLoan: UserLoan = {
            orderId: newOrder.id,
            amount: total,
            dueDate: loanDueDate.toISOString(),
            status: 'unpaid',
        };
        const updatedLoans = [...(user.loans || []), newLoan];
        updateUser({ loans: updatedLoans });

        toast({
            title: 'Loan Approved!',
            description: `Your order #${newOrder.id} has been placed with credit.`,
        });
    } else {
         toast({
            title: 'Thank you for your order!',
            description: `Your order #${newOrder.id} has been placed.`,
        });
    }

    addOrder(newOrder);
    clearCart();
    router.push('/dashboard/orders');
  };
  
  if (!isMounted) {
    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold font-headline text-center mb-8">Checkout</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div>
                    <Card>
                        <CardHeader><CardTitle className="font-headline">Shipping Information</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                             <div className="grid grid-cols-2 gap-4">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <Skeleton className="h-10 w-full" />
                            <div className="grid grid-cols-2 gap-4">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="mt-8">
                        <CardHeader>
                            <CardTitle className="font-headline">Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-36 w-full" />
                        </CardContent>
                    </Card>
                </div>
                <div>
                    <Card>
                        <CardHeader><CardTitle className="font-headline">Order Summary</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                           <div className="space-y-4">
                             <Skeleton className="h-16 w-full" />
                             <Skeleton className="h-16 w-full" />
                           </div>
                            <Separator />
                            <div className="flex justify-between"><p>Subtotal</p><Skeleton className="h-6 w-24" /></div>
                            <div className="flex justify-between"><p>Shipping</p><Skeleton className="h-6 w-20" /></div>
                            <Separator />
                            <div className="flex justify-between font-bold text-lg"><p>Total</p><Skeleton className="h-7 w-28" /></div>
                            <Skeleton className="h-11 w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
  }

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
                  <Input id="first-name" placeholder="John" required defaultValue={user?.name.split(' ')[0]} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">Last Name</Label>
                  <Input id="last-name" placeholder="Doe" required defaultValue={user?.name.split(' ').slice(1).join(' ')} />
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
              <RadioGroup 
                value={paymentMethod} 
                onValueChange={(value) => setPaymentMethod(value as any)}
                className="space-y-4"
              >
                <Label className="flex items-center space-x-3 rounded-md border p-4 cursor-pointer">
                  <RadioGroupItem value="virtual" id="virtual" />
                  <Wallet className="h-6 w-6 text-primary" />
                  <div className='flex flex-col'>
                    <span className="font-medium">VirtualPay</span>
                    <span className="font-light text-xs">Balance: KES {(user?.walletBalance || 0).toLocaleString()}</span>
                  </div>
                </Label>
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
                 <Label className="flex items-center space-x-3 rounded-md border p-4 cursor-pointer">
                  <RadioGroupItem value="loan" id="loan" />
                  <HandCoins className="h-6 w-6 text-primary" />
                  <span className="font-medium">Pay with Loan</span>
                </Label>
              </RadioGroup>
               {paymentMethod === 'loan' && (
                <Card className="mt-4 bg-muted/50 border-primary/50">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <HandCoins className="h-5 w-5" />
                            Loan Terms
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm space-y-2">
                        <div className="flex justify-between">
                            <span>Loan Amount:</span>
                            <span className="font-semibold">KES {total.toLocaleString()}</span>
                        </div>
                         <div className="flex justify-between">
                            <span>Interest (10%):</span>
                            <span className="font-semibold">KES {(total * LOAN_INTEREST_RATE).toLocaleString()}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-bold">
                            <span>Total Repayment:</span>
                            <span>KES {loanRepaymentAmount.toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-muted-foreground pt-2">
                            You must repay the full amount by <span className="font-semibold">{format(loanDueDate, 'PPP')}</span>. By proceeding, you agree to our loan terms and conditions.
                        </p>
                    </CardContent>
                </Card>
              )}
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
                    <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted">
                        {isDataSaver ? (
                            <div className="flex h-full w-full items-center justify-center">
                                <ImageOff className="h-8 w-8 text-muted-foreground" />
                            </div>
                        ) : (
                            <Image src={product.image} alt={product.name} fill className="object-cover" />
                        )}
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
                {paymentMethod === 'loan' ? `Confirm Loan & Place Order` : `Pay KES ${total.toLocaleString()}`}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}

    