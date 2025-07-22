
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { Package, Truck, CheckCircle, Flag } from 'lucide-react';
import Link from 'next/link';
import { useOrders } from '@/hooks/use-orders';
import { useAuth } from '@/hooks/use-auth';
import type { Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const statusMap: { [key: string]: { icon: React.ElementType; color: string; progress: number } } = {
  Pending: { icon: Package, color: 'text-sky-500', progress: 25 },
  Shipped: { icon: Truck, color: 'text-orange-500', progress: 75 },
  Completed: { icon: CheckCircle, color: 'text-green-500', progress: 100 },
  Cancelled: { icon: CheckCircle, color: 'text-destructive', progress: 0 },
};

export default function OrdersPage() {
    const { orders } = useOrders();
    const { user } = useAuth();
    const { toast } = useToast();

    const myOrders = user ? orders.filter(order => order.buyerId === user.id) : [];

    const handleReportIssue = (order: Order) => {
        try {
            const existingReports = JSON.parse(localStorage.getItem('reports') || '[]');
            const newReport = {
                id: `rep_${Date.now()}`,
                targetId: order.id,
                targetName: `Order #${order.id}`,
                targetImage: order.items[0]?.product.image,
                type: 'Order',
                reason: 'Awaiting user details',
                reporterId: user?.id,
                reporterName: user?.name,
                date: new Date().toISOString(),
                status: 'Pending',
            };
            localStorage.setItem('reports', JSON.stringify([...existingReports, newReport]));
            toast({
                title: 'Report Submitted',
                description: 'Your report is under investigation and will be processed within 72 hours.',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Could not submit your report. Please try again.',
                variant: 'destructive',
            });
        }
    };

  if (myOrders.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="mx-auto h-24 w-24 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-bold font-headline">No Orders Yet</h1>
        <p className="mt-2 text-muted-foreground">You haven&apos;t placed any orders. Let&apos;s change that!</p>
        <Button asChild className="mt-6">
          <Link href="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">My Orders</h1>
      <div className="space-y-6">
        {myOrders.map((order) => {
          const statusInfo = statusMap[order.status] || { icon: Package, color: 'text-muted-foreground', progress: 0 };
          const StatusIcon = statusInfo.icon;

          return (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="font-headline">Order {order.id}</CardTitle>
                    <CardDescription>Placed on {new Date(order.date).toLocaleDateString()}</CardDescription>
                  </div>
                  <div className={`flex items-center gap-2 font-semibold ${statusInfo.color}`}>
                    <StatusIcon className="h-5 w-5" />
                    <span>{order.status}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Progress value={statusInfo.progress} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>Ordered</span>
                    <span>Shipped</span>
                    <span>Delivered</span>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-4">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                      />
                      <div className="flex-grow">
                        <p className="font-semibold">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        KES {(item.product.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                <span className="font-bold">
                  Total: KES {order.subtotal.toLocaleString()}
                </span>
                <div className="flex gap-2">
                    <Button variant="destructive" size="sm" onClick={() => handleReportIssue(order)}>
                        <Flag className="mr-2 h-4 w-4" />
                        Report Issue
                    </Button>
                    <Button disabled>Track Order</Button>
                </div>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
