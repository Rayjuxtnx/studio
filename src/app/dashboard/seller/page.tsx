
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PlusCircle, Package, DollarSign, ShoppingCart, MoreHorizontal, Pencil, Trash2, CalendarClock, CheckCircle, XCircle, PackageCheck, Printer, MessageSquare, Eye as EyeIcon, LineChart, History, Settings, Star, Crown, CornerUpLeft, Flag } from 'lucide-react';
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


const mockSellerProducts = [
    { id: '1', name: 'Handwoven Kente Scarf', price: 3500, status: 'Active', negotiable: false, stock: 15 },
    { id: '5', name: 'Nigerian Adire T-Shirt', price: 2800, status: 'Active', negotiable: true, stock: 32 },
    { id: '12', name: 'Ugandan Barkcloth Wallet', price: 2100, status: 'Out of Stock', negotiable: false, stock: 0 },
];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Active: 'default',
  Inactive: 'secondary',
  'Out of Stock': 'outline',
};

const mockSalesData = [
  { date: "Sun", sales: 2000 },
  { date: "Mon", sales: 3400 },
  { date: "Tue", sales: 2800 },
  { date: "Wed", sales: 5100 },
  { date: "Thu", sales: 4200 },
  { date: "Fri", sales: 6000 },
  { date: "Sat", sales: 7500 },
];

const chartConfig = {
  sales: {
    label: "Sales (KES)",
    color: "hsl(var(--primary))",
  },
};

const mockRecentOrders = [
  { id: 'ORD-001', customerName: 'Juma Khamis', date: '2024-07-28', total: 3500, status: 'Shipped' },
  { id: 'ORD-002', customerName: 'Amina Yusuf', date: '2024-07-28', total: 2800, status: 'Pending' },
  { id: 'ORD-003', customerName: 'David Omondi', date: '2024-07-27', total: 9800, status: 'Completed' },
  { id: 'ORD-004', customerName: 'Fatima Ibrahim', date: '2024-07-26', total: 2100, status: 'Completed' },
  { id: 'ORD-005', customerName: 'Brian Mwangi', date: '2024-07-26', total: 5000, status: 'Pending' },
];

const orderStatusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Pending: 'outline',
  Shipped: 'secondary',
  Completed: 'default',
  Cancelled: 'destructive',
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

function OrderTable({ orders }: { orders: typeof mockRecentOrders }) {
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
      
      {/* Sales Overview Section */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-2">
            <CardHeader className="relative flex-row items-start">
                <div className="flex-1">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <CardDescription>Your income over different periods.</CardDescription>
                </div>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="weekly" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 h-9">
                        <TabsTrigger value="daily">Daily</TabsTrigger>
                        <TabsTrigger value="weekly">Weekly</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                    <TabsContent value="daily" className="pt-6">
                        <div className="text-3xl font-bold">KES 7,500</div>
                        <p className="text-xs text-muted-foreground">+20% from yesterday</p>
                    </TabsContent>
                    <TabsContent value="weekly" className="pt-6">
                        <div className="text-3xl font-bold">KES 31,000</div>
                        <p className="text-xs text-muted-foreground">+15% from last week</p>
                    </TabsContent>
                    <TabsContent value="monthly" className="pt-6">
                        <div className="text-3xl font-bold">KES 124,500</div>
                        <p className="text-xs text-muted-foreground">+5% from last month</p>
                    </TabsContent>
                </Tabs>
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
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Orders</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">25</div>
            <p className="text-xs text-muted-foreground">+10 from last week</p>
            </CardContent>
        </Card>
      </div>

      {/* Earnings & Payouts */}
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Earnings &amp; Payouts</CardTitle>
          <CardDescription>Manage your balance and view payout history.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8 md:grid-cols-2">
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                <p className="text-4xl font-bold">KES 89,500</p>
                <p className="text-xs text-muted-foreground">Available for your next scheduled payout.</p>
            </div>
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Pending Payouts</p>
                <p className="text-4xl font-bold">KES 12,000</p>
                <p className="text-xs text-muted-foreground">From orders still in their return window.</p>
            </div>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
            <Button variant="outline">
                <History className="mr-2 h-4 w-4" />
                View Payout History
            </Button>
            <Button asChild>
                <Link href="/dashboard/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Manage Payout Settings
                </Link>
            </Button>
        </CardFooter>
      </Card>
      
      {/* Sales Trend and more stats */}
       <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="font-headline">Sales Trend</CardTitle>
            <CardDescription>Your sales performance over the last 7 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockSalesData}>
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
          </CardContent>
        </Card>
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <PackageCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">150</div>
                <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cancelled/Refunded</CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                <div className="text-2xl font-bold">1</div>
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
                    <OrderTable orders={mockRecentOrders} />
                </TabsContent>
                <TabsContent value="pending" className="mt-4">
                    <OrderTable orders={mockRecentOrders.filter(o => o.status === 'Pending')} />
                </TabsContent>
                <TabsContent value="shipped" className="mt-4">
                    <OrderTable orders={mockRecentOrders.filter(o => o.status === 'Shipped')} />
                </TabsContent>
                <TabsContent value="completed" className="mt-4">
                    <OrderTable orders={mockRecentOrders.filter(o => o.status === 'Completed')} />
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
            <CardDescription>Your average rating is 4.8 out of 5 stars.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-6">
            <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src="https://placehold.co/40x40.png" alt="Amina" />
                <AvatarFallback>AY</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Amina Yusuf</p>
                  <div className="flex items-center gap-0.5 text-primary">
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1">&quot;Incredible quality and fast shipping! Will definitely buy again.&quot;</p>
                <div className="mt-2 flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                        <CornerUpLeft className="mr-2 h-4 w-4" />
                        Respond
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                        <Flag className="mr-2 h-4 w-4" />
                        Flag
                    </Button>
                </div>
              </div>
            </div>
            <Separator />
            <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src="https://placehold.co/40x40.png" alt="David" />
                <AvatarFallback>DO</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">David Omondi</p>
                  <div className="flex items-center gap-0.5 text-primary">
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 fill-primary" />
                    <Star className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-1">&quot;The product was great, but the packaging could be better.&quot;</p>
                <div className="mt-2 flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                        <CornerUpLeft className="mr-2 h-4 w-4" />
                        Respond
                    </Button>
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
                        <Flag className="mr-2 h-4 w-4" />
                        Flag
                    </Button>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full">View All Reviews</Button>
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
                  <TableCell>
                    <div className="font-medium">David Omondi</div>
                    <div className="text-sm text-muted-foreground">david.o@example.com</div>
                  </TableCell>
                  <TableCell className="text-right">KES 24,300</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Juma Khamis</div>
                    <div className="text-sm text-muted-foreground">j.khamis@example.com</div>
                  </TableCell>
                  <TableCell className="text-right">KES 18,900</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">Fatima Ibrahim</div>
                    <div className="text-sm text-muted-foreground">fatima.i@example.com</div>
                  </TableCell>
                  <TableCell className="text-right">KES 15,200</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
