'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Package, DollarSign, ShoppingCart, MoreHorizontal, Pencil, Trash2, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from '@/hooks/use-auth';
import { differenceInDays, isAfter } from 'date-fns';
import { Progress } from '@/components/ui/progress';

const mockSellerProducts = [
    { id: '1', name: 'Handwoven Kente Scarf', price: 3500, status: 'Active', negotiable: false, stock: 15 },
    { id: '5', name: 'Nigerian Adire T-Shirt', price: 2800, status: 'Active', negotiable: true, stock: 32 },
    { id: '12', name: 'Ugandan Barkcloth Wallet', price: 2100, status: 'Inactive', negotiable: false, stock: 0 },
];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Active: 'default',
  Inactive: 'secondary',
  'Out of Stock': 'outline',
};

function SubscriptionStatusCard() {
    const { user } = useAuth();

    if (!user) {
        return null;
    }

    const endDate = user.subscriptionEndDate ? new Date(user.subscriptionEndDate) : null;
    const isActive = endDate && isAfter(endDate, new Date());
    const daysRemaining = endDate ? differenceInDays(endDate, new Date()) : 0;
    const progress = Math.max(0, (daysRemaining / 30) * 100);

    let statusComponent;

    if (isActive) {
        statusComponent = (
            <div className="space-y-4">
                <div className='flex items-center justify-between'>
                    <Badge>Active</Badge>
                    <p className="text-sm font-medium">{daysRemaining} days remaining</p>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-sm text-muted-foreground">Your seller account is active. You can list and manage products.</p>
            </div>
        );
    } else if (endDate) { // Expired
        statusComponent = (
            <div className="space-y-4 text-center md:text-left">
                <Badge variant="destructive">Expired</Badge>
                <p className="font-medium">Your subscription has expired.</p>
                <p className="text-sm text-muted-foreground">Please renew your subscription to continue selling products.</p>
                <Button asChild>
                    <Link href="/sell">Renew Now</Link>
                </Button>
            </div>
        );
    } else { // Never subscribed
         statusComponent = (
            <div className="space-y-4 text-center md:text-left">
                <Badge variant="secondary">Inactive</Badge>
                <p className="font-medium">You do not have an active subscription.</p>
                <p className="text-sm text-muted-foreground">Subscribe to start listing and selling your products.</p>
                <Button asChild>
                    <Link href="/sell">Subscribe Now</Link>
                </Button>
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><CalendarClock className="h-5 w-5" />Subscription Status</CardTitle>
            </CardHeader>
            <CardContent>
                {statusComponent}
            </CardContent>
        </Card>
    )
}

export default function SellerHubPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Seller Hub</h1>
        <Button asChild>
          <Link href="/sell">
            <PlusCircle className="mr-2 h-4 w-4" />
            List New Product
          </Link>
        </Button>
      </div>

      <SubscriptionStatusCard />
      
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 12,400</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">3 products in total</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Needs fulfillment</p>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">My Products</CardTitle>
          <CardDescription>Manage your product listings here.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Negotiable</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockSellerProducts.length > 0 ? mockSellerProducts.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>KES {product.price.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariantMap[product.status] || 'default'}>{product.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.negotiable ? 'secondary' : 'outline'}>
                      {product.negotiable ? 'Yes' : 'No'}
                    </Badge>
                  </TableCell>
                   <TableCell>{product.stock}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Pencil className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Delist</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  You haven&apos;t listed any products yet.
                </TableCell>
              </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
