
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { Package, Truck, CheckCircle } from 'lucide-react';
import Link from 'next/link';

// Mock Data
const mockOrders = [
  // This array is intentionally empty to reflect a new user's dashboard.
  // Example structure for a populated order:
  /*
  {
    id: 'ORD-001',
    date: '2024-07-15',
    status: 'Shipped',
    progress: 75,
    items: [
      {
        id: '1',
        name: 'Handwoven Kente Scarf',
        price: 3500,
        quantity: 1,
        image: 'https://placehold.co/600x400.png',
      },
    ],
    total: 4000, // Includes shipping
  },
  */
];

const statusMap: { [key: string]: { icon: React.ElementType; color: string } } = {
  Ordered: { icon: Package, color: 'text-sky-500' },
  Packed: { icon: Package, color: 'text-blue-500' },
  Shipped: { icon: Truck, color: 'text-orange-500' },
  Delivered: { icon: CheckCircle, color: 'text-green-500' },
};

export default function OrdersPage() {
  if (mockOrders.length === 0) {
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
        {mockOrders.map((order) => {
          const StatusIcon = statusMap[order.status]?.icon || Package;
          const statusColor = statusMap[order.status]?.color || 'text-muted-foreground';

          return (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="font-headline">Order {order.id}</CardTitle>
                    <CardDescription>Placed on {order.date}</CardDescription>
                  </div>
                  <div className={`flex items-center gap-2 font-semibold ${statusColor}`}>
                    <StatusIcon className="h-5 w-5" />
                    <span>{order.status}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Progress value={order.progress} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground mt-2">
                    <span>Ordered</span>
                    <span>Packed</span>
                    <span>Shipped</span>
                    <span>Delivered</span>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4">
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="rounded-md object-cover"
                      />
                      <div className="flex-grow">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        KES {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                <span className="font-bold">
                  Total: KES {order.total.toLocaleString()}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline">Reorder</Button>
                  <Button>Track Order</Button>
                </div>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
