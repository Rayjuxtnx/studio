
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Bell, PlusCircle, Package, DollarSign, ShoppingCart, MoreHorizontal, Pencil, Trash2, CalendarClock, CheckCircle, XCircle, PackageCheck, Printer, MessageSquare, Eye as EyeIcon, LineChart, History, Settings, Star, Crown, CornerUpLeft, Flag, Info, Megaphone, Ticket, BarChartHorizontal, Tag, FileText, CalendarDays, AreaChart as AreaChartIcon, Undo2, LifeBuoy, HelpCircle, Landmark } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from '@/hooks/use-auth';
import { differenceInDays, isAfter } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useProducts } from '@/hooks/use-products';
import { useOrders } from '@/hooks/use-orders';
import type { Order } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';


const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Active: 'default',
  Inactive: 'secondary',
  'Out of Stock': 'outline',
};


const chartConfig = {
  sales: {
    label: "Sales (KES)",
    color: "hsl(var(--primary))",
  },
};


const orderStatusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Pending: 'outline',
  Shipped: 'secondary',
  Completed: 'default',
  Cancelled: 'destructive',
};

const mockNotificationsData: any[] = [];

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

function OrderTable({ orders }: { orders: any[] }) {
  if (orders.length === 0) {
    return <p className="text-center text-muted-foreground py-8">No orders in this category.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order ID</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium">{order.id}</TableCell>
            <TableCell>{order.customerName}</TableCell>
            <TableCell>{order.date}</TableCell>
            <TableCell>KES {order.total.toLocaleString()}</TableCell>
            <TableCell>
              <Badge variant={orderStatusVariantMap[order.status] || 'default'}>{order.status}</Badge>
            </TableCell>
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
                    <EyeIcon className="mr-2 h-4 w-4" />
                    <span>View Details</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <PackageCheck className="mr-2 h-4 w-4" />
                    <span>Update Status</span>
                  </DropdownMenuItem>
                   <DropdownMenuItem>
                    <Printer className="mr-2 h-4 w-4" />
                    <span>Print Invoice</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    <span>Contact Buyer</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function SellerHubPage() {
    const { user } = useAuth();
    const { products } = useProducts();
    const { orders } = useOrders();
    const { toast } = useToast();
    const [advanceAmount, setAdvanceAmount] = React.useState('');
    const [withdrawalAmount, setWithdrawalAmount] = React.useState('');


    const PLATFORM_FEE_PERCENTAGE = 0.03;
    const ADVANCE_FEE_RATE = 0.05; // 5% fee
    const MAX_ADVANCE_PERCENTAGE = 0.8; // 80% of pending

    const [sellerOrders, myProducts, salesData, financials] = React.useMemo(() => {
        if (!user || !orders || !products) {
            return [[], [], [], { currentBalance: 0, pendingBalance: 0, totalRevenue: 0, totalSales: 0, pendingOrders: 0, completedOrders: 0 }];
        }
        
        const myProducts = products.filter(p => p.sellerId === user.id);
        const myProductIds = myProducts.map(p => p.id);

        const sellerOrders = orders.filter(order =>
            order.items.some(item => myProductIds.includes(item.product.id))
        ).map(order => ({
            ...order,
            items: order.items.filter(item => myProductIds.includes(item.product.id)),
        }));

        const totalRevenue = sellerOrders.reduce((acc, order) => {
            const orderTotal = order.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
            return acc + orderTotal;
        }, 0);
        
        let currentBalance = 0;
        let pendingBalance = 0;

        sellerOrders.forEach(order => {
            const orderValue = order.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
            const sellerEarning = orderValue * (1 - PLATFORM_FEE_PERCENTAGE);
            
            if (order.status === 'Completed') {
                currentBalance += sellerEarning;
            } else { 
                pendingBalance += sellerEarning;
            }
        });

        const financials = {
            currentBalance,
            pendingBalance,
            totalRevenue,
            totalSales: sellerOrders.length,
            pendingOrders: sellerOrders.filter(o => o.status === 'Pending').length,
            completedOrders: sellerOrders.filter(o => o.status === 'Completed').length,
        };
        
        const salesData = Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            
            const dailySales = sellerOrders
                .filter(order => order.date.startsWith(dateString))
                .reduce((sum, order) => sum + order.subtotal, 0);

            return {
                date: date.toLocaleDateString('en-US', { weekday: 'short' }),
                sales: dailySales,
            };
        }).reverse();
        
        return [sellerOrders, myProducts, salesData, financials];

    }, [user, orders, products]);

    const recentOrdersForTable = sellerOrders.map(o => ({
      id: o.id,
      customerName: 'Valued Customer',
      date: new Date(o.date).toLocaleDateString(),
      total: o.subtotal,
      status: o.status,
    }));

    const maxAdvance = financials.pendingBalance * MAX_ADVANCE_PERCENTAGE;
    const advanceAmountNum = parseFloat(advanceAmount) || 0;
    const advanceFee = advanceAmountNum * ADVANCE_FEE_RATE;
    const receivedAmount = advanceAmountNum - advanceFee;

    const handleRequestAdvance = () => {
        if (advanceAmountNum <= 0) {
            toast({ title: "Invalid Amount", description: "Please enter a valid amount.", variant: "destructive" });
            return;
        }
        if (advanceAmountNum > maxAdvance) {
            toast({ title: "Amount Too High", description: `You can request an advance of up to KES ${maxAdvance.toLocaleString()}.`, variant: "destructive" });
            return;
        }

        toast({
            title: "Advance Request Submitted!",
            description: `Your request for KES ${advanceAmountNum.toLocaleString()} has been submitted for processing.`
        });
        setAdvanceAmount('');
    };

    const handleRequestWithdrawal = () => {
        const withdrawalAmountNum = parseFloat(withdrawalAmount) || 0;
         if (withdrawalAmountNum <= 0) {
            toast({ title: "Invalid Amount", description: "Please enter a valid withdrawal amount.", variant: "destructive" });
            return;
        }
        if (withdrawalAmountNum > financials.currentBalance) {
            toast({ title: "Insufficient Funds", description: "Your withdrawal request exceeds your available balance.", variant: "destructive" });
            return;
        }

        toast({
            title: "Withdrawal Request Submitted",
            description: `Your request to withdraw KES ${withdrawalAmountNum.toLocaleString()} is being processed.`
        });
        setWithdrawalAmount('');
    }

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
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-2">
            <CardHeader className="relative flex-row items-start">
                <div className="flex-1">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <CardDescription>Gross sales before platform fees.</CardDescription>
                </div>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">KES {financials.totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Platform fee of {PLATFORM_FEE_PERCENTAGE * 100}% will be deducted from payouts.</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{financials.pendingOrders}</div>
            <p className="text-xs text-muted-foreground">Orders awaiting fulfillment.</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Orders</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{financials.completedOrders}</div>
            <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Seller Wallet &amp; Payouts</CardTitle>
          <CardDescription>Manage your balance and view payout history. Balances are net after 3% platform fee.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8 md:grid-cols-2">
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Available for Payout</p>
                <p className="text-4xl font-bold">KES {financials.currentBalance.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">This is your current wallet balance.</p>
            </div>
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Payouts</p>
                <p className="text-4xl font-bold">KES {financials.pendingBalance.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">From orders still in their return window.</p>
            </div>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
            <Dialog onOpenChange={(open) => !open && setWithdrawalAmount('')}>
                <DialogTrigger asChild>
                    <Button variant="default" disabled={financials.currentBalance <= 0}>
                        <Landmark className="mr-2 h-4 w-4" />
                        Withdraw Funds
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="font-headline">Request Withdrawal</DialogTitle>
                        <DialogDescription>
                            Withdraw funds to your linked payout method. Requests are processed within 2-3 business days.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Card className="bg-muted/50">
                            <CardContent className="p-4">
                                <Label>Available Balance</Label>
                                <p className="text-2xl font-bold">KES {financials.currentBalance.toLocaleString()}</p>
                            </CardContent>
                        </Card>
                        <div className="space-y-2">
                            <Label htmlFor="withdrawal-amount">Amount to Withdraw</Label>
                            <Input
                                id="withdrawal-amount"
                                type="number"
                                placeholder={`e.g., ${Math.floor(financials.currentBalance)}`}
                                value={withdrawalAmount}
                                onChange={(e) => setWithdrawalAmount(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            onClick={handleRequestWithdrawal}
                            disabled={!withdrawalAmount || parseFloat(withdrawalAmount) <= 0 || parseFloat(withdrawalAmount) > financials.currentBalance}
                        >
                            Confirm Withdrawal
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <Dialog onOpenChange={(open) => !open && setAdvanceAmount('')}>
                <DialogTrigger asChild>
                    <Button variant="secondary" disabled={financials.pendingBalance <= 0}>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Request Advance
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader>
                        <DialogTitle className="font-headline">Request Payout Advance</DialogTitle>
                        <DialogDescription>
                            Get cash now based on your pending payouts. This can help you manage your cash flow while waiting for orders to complete.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertTitle>How it Works</AlertTitle>
                            <AlertDescription>
                                You can request an advance of up to <b>{MAX_ADVANCE_PERCENTAGE * 100}%</b> of your pending balance (<b>KES {maxAdvance.toLocaleString()}</b>). A flat <b>{ADVANCE_FEE_RATE * 100}%</b> service fee will be applied to the advance amount.
                            </AlertDescription>
                        </Alert>
                        <div className="space-y-2">
                            <Label htmlFor="advance-amount">How much would you like to request?</Label>
                            <Input 
                                id="advance-amount" 
                                type="number" 
                                placeholder={`e.g., ${Math.floor(maxAdvance / 2)}`}
                                value={advanceAmount}
                                onChange={(e) => setAdvanceAmount(e.target.value)}
                            />
                        </div>
                        {advanceAmountNum > 0 && (
                            <Card className="bg-muted/50">
                                <CardContent className="p-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span>Requested Advance:</span>
                                        <span className="font-medium">KES {advanceAmountNum.toLocaleString()}</span>
                                    </div>
                                     <div className="flex justify-between text-destructive">
                                        <span>- {ADVANCE_FEE_RATE * 100}% Service Fee:</span>
                                        <span className="font-medium">KES {advanceFee.toLocaleString()}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between font-bold">
                                        <span>You will receive:</span>
                                        <span>KES {receivedAmount.toLocaleString()}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                    <DialogFooter>
                        <Button onClick={handleRequestAdvance} disabled={advanceAmountNum <= 0 || advanceAmountNum > maxAdvance}>
                            Confirm & Request Advance
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
             <Button variant="outline" disabled={sellerOrders.length === 0}>
                <History className="mr-2 h-4 w-4" />
                View Payout History
            </Button>
        </CardFooter>
      </Card>
      
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Sales Trend</CardTitle>
            <CardDescription>Your sales performance over the last 7 days.</CardDescription>
          </CardHeader>
          <CardContent>
            {financials.totalSales > 0 ? (
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salesData}>
                        <XAxis
                            dataKey="date"
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `KES ${value / 1000}k`}
                        />
                        <Tooltip
                            cursor={{ fill: 'hsl(var(--muted))' }}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            ) : (
                <div className="flex h-[300px] flex-col items-center justify-center gap-4 text-center">
                    <LineChart className="h-16 w-16 text-muted-foreground" />
                    <div className="space-y-1">
                        <h3 className="font-semibold">No Sales Data</h3>
                        <p className="text-sm text-muted-foreground">Your sales trends will appear here once you make a sale.</p>
                    </div>
                </div>
            )}
          </CardContent>
        </Card>
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <PackageCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">{financials.totalSales}</div>
                <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cancelled/Refunded</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
            </Card>
        </div>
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
              {myProducts.length > 0 ? myProducts.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>KES {product.price.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariantMap[product.status] || 'default'}>{product.status || 'Active'}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.negotiable ? 'secondary' : 'outline'}>
                      {product.negotiable ? 'Yes' : 'No'}
                    </Badge>
                  </TableCell>
                   <TableCell>{product.stock || 'N/A'}</TableCell>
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
                          <EyeIcon className="mr-2 h-4 w-4" />
                          <span>View Listing</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Pencil className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <LineChart className="mr-2 h-4 w-4" />
                          <span>View Performance</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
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

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Recent Orders</CardTitle>
          <CardDescription>Manage and fulfill your customer orders.</CardDescription>
        </CardHeader>
        <CardContent>
            <Tabs defaultValue="all">
                <TabsList>
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="shipped">Shipped</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                </TabsList>
                <TabsContent value="all" className="mt-4">
                    <OrderTable orders={recentOrdersForTable} />
                </TabsContent>
                <TabsContent value="pending" className="mt-4">
                    <OrderTable orders={recentOrdersForTable.filter(o => o.status === 'Pending')} />
                </TabsContent>
                <TabsContent value="shipped" className="mt-4">
                    <OrderTable orders={recentOrdersForTable.filter(o => o.status === 'Shipped')} />
                </TabsContent>
                <TabsContent value="completed" className="mt-4">
                    <OrderTable orders={recentOrdersForTable.filter(o => o.status === 'Completed')} />
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>

      <div className="space-y-2 pt-8">
        <h2 className="text-2xl font-bold font-headline">Customer Insights</h2>
        <p className="text-muted-foreground">Understand your customers better to grow your business.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle>Recent Reviews & Ratings</CardTitle>
            <CardDescription>Your average rating will appear here after your first review.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
             <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4 text-center">
                <Star className="h-16 w-16 text-muted-foreground" />
                <div className="space-y-1">
                    <h3 className="font-semibold">No Reviews Yet</h3>
                    <p className="text-sm text-muted-foreground">Customer reviews will be displayed here.</p>
                </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>View All Reviews</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Crown className="h-5 w-5 text-amber-500" /> Top Buyers</CardTitle>
            <CardDescription>Your most loyal customers.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Spent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={2} className="h-48 text-center text-muted-foreground">
                    Your top buyers will appear here.
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2 pt-8">
        <h2 className="text-2xl font-bold font-headline">Notifications & Alerts</h2>
        <p className="text-muted-foreground">Stay updated with important events in your store.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Notifications</CardTitle>
          <CardDescription>A log of important events and announcements in your store.</CardDescription>
        </CardHeader>
        <CardContent>
          {mockNotificationsData.length > 0 ? (
            <div className="space-y-4">
              {mockNotificationsData.map((notification, index) => {
                const Icon = notification.icon;
                return (
                  <div key={index} className="flex items-start gap-4">
                    <div className="mt-1">
                      <Icon className={cn("h-5 w-5", notification.iconColor)} />
                    </div>
                    <div className="flex-grow">
                      <p className="font-semibold">{notification.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {notification.description}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">
                      {notification.time}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex h-full min-h-[150px] flex-col items-center justify-center gap-4 text-center">
              <Bell className="h-16 w-16 text-muted-foreground" />
              <div className="space-y-1">
                <h3 className="font-semibold">No New Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Your notifications will appear here.
                </p>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full" disabled>View All Notifications</Button>
        </CardFooter>
      </Card>

      <div className="space-y-2 pt-8">
        <h2 className="text-2xl font-bold font-headline">Marketing & Promotions</h2>
        <p className="text-muted-foreground">Boost your sales with promotional tools.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Megaphone className="h-5 w-5" /> Marketing Tools</CardTitle>
            <CardDescription>Create discounts and promotions to attract more customers.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                    <Ticket className="mr-4 h-6 w-6 text-primary" />
                    <div className="text-left">
                        <p className="font-semibold">Manage Coupons</p>
                        <p className="text-xs text-muted-foreground">Create unique discount codes.</p>
                    </div>
                </Button>
                <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                    <Tag className="mr-4 h-6 w-6 text-green-500" />
                    <div className="text-left">
                        <p className="font-semibold">Product Promotions</p>
                        <p className="text-xs text-muted-foreground">Run sales on specific items.</p>
                    </div>
                </Button>
                 <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                    <BarChartHorizontal className="mr-4 h-6 w-6 text-blue-500" />
                    <div className="text-left">
                        <p className="font-semibold">Run Ad Campaigns</p>
                        <p className="text-xs text-muted-foreground">Feature your products (coming soon).</p>
                    </div>
                </Button>
            </div>
          </CardContent>
           <CardFooter>
            <Button variant="outline" className="w-full" disabled>View All Marketing Tools</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Best Sellers</CardTitle>
            <CardDescription>Your top-performing products.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Sales</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell colSpan={2} className="h-48 text-center text-muted-foreground">
                    Your best sellers will appear here.
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

       <div className="space-y-2 pt-8">
        <h2 className="text-2xl font-bold font-headline">Reports &amp; Analytics</h2>
        <p className="text-muted-foreground">Dive deep into your sales data to make informed decisions.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 flex flex-col">
            <CardHeader className="flex-row items-center justify-between">
            <div>
                <CardTitle>Download Reports</CardTitle>
                <CardDescription>Export your data in CSV format.</CardDescription>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={sellerOrders.length === 0}>
                  <CalendarDays className="mr-2 h-4 w-4" />
                  <span>Last 30 Days</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Last 7 Days</DropdownMenuItem>
                <DropdownMenuItem>Last 30 Days</DropdownMenuItem>
                <DropdownMenuItem>Last 90 Days</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </CardHeader>
            <CardContent className="flex-grow">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled={sellerOrders.length === 0}>
                    <FileText className="mr-4 h-6 w-6 text-primary" />
                    <div className="text-left">
                        <p className="font-semibold">Sales Report</p>
                        <p className="text-xs text-muted-foreground">Detailed breakdown of all sales.</p>
                    </div>
                </Button>
                <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled={sellerOrders.length === 0}>
                    <FileText className="mr-4 h-6 w-6 text-green-500" />
                    <div className="text-left">
                        <p className="font-semibold">Payouts Report</p>
                        <p className="text-xs text-muted-foreground">History of all payouts to you.</p>
                    </div>
                </Button>
            </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Return Rate</CardTitle>
            <Undo2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <p className="text-xs text-muted-foreground">No returns this month</p>
            </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
            <CardHeader>
            <CardTitle>Product Views vs. Purchases</CardTitle>
            <CardDescription>Understand your conversion funnel.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex h-[300px] flex-col items-center justify-center gap-4 text-center">
                    <AreaChartIcon className="h-16 w-16 text-muted-foreground" />
                    <div className="space-y-1">
                        <h3 className="font-semibold">No Analytics Data</h3>
                        <p className="text-sm text-muted-foreground">Data will appear here once customers start viewing your products.</p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>

      <div className="space-y-2 pt-8">
        <h2 className="text-2xl font-bold font-headline">Support &amp; Resources</h2>
        <p className="text-muted-foreground">Find answers to your questions and get help from our team.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Help Center</CardTitle>
            <CardDescription>Access resources to help you succeed as a seller.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                <LifeBuoy className="mr-4 h-6 w-6 text-primary" />
                <div className="text-left">
                    <p className="font-semibold">Contact Support</p>
                    <p className="text-xs text-muted-foreground">Get help from our team.</p>
                </div>
            </Button>
            <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                <HelpCircle className="mr-4 h-6 w-6 text-green-500" />
                <div className="text-left">
                    <p className="font-semibold">Knowledge Base</p>
                    <p className="text-xs text-muted-foreground">Read how-to articles.</p>
                </div>
            </Button>
            <Button variant="outline" className="w-full justify-start p-4 h-auto" disabled>
                <Info className="mr-4 h-6 w-6 text-blue-500" />
                <div className="text-left">
                    <p className="font-semibold">Seller Policies</p>
                    <p className="text-xs text-muted-foreground">Understand the rules.</p>
                </div>
            </Button>
        </CardContent>
      </Card>

    </div>
  );
}
