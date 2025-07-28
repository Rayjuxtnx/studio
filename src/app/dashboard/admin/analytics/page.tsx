
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AreaChart, BarChart as BarChartIcon, TrendingUp, Users, ShoppingCart, Percent, MousePointerClick, ArrowRight, ArrowDown } from 'lucide-react';
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import type { User, Order, Product } from '@/lib/types';
import { useProducts } from '@/hooks/use-products';
import { useOrders } from '@/hooks/use-orders';
import { createClient } from '@/lib/supabase/client';

const chartConfig = {
    views: { label: "Views" },
    searches: { label: "Searches" },
};

export default function AdminAnalyticsPage() {
    const supabase = createClient();
    const { products } = useProducts();
    const { orders } = useOrders();
    const [allUsers, setAllUsers] = React.useState<User[]>([]);

    const [analyticsData, setAnalyticsData] = React.useState({
        topCategoriesData: [] as any[],
        topSellersData: [] as any[],
        conversionRate: 0,
        bounceRate: 0,
        avgSessionDuration: '0m 0s',
        newUsers: 0,
        userDropOff: {
            productView: 0,
            addedToCart: 0,
            startedCheckout: 0,
            completedPurchase: 0,
        }
    });
    
    React.useEffect(() => {
        const fetchUsers = async () => {
            const { data: users, error } = await supabase.from('users').select('*');
            if (users) {
                setAllUsers(users as User[]);
            }
        };
        fetchUsers();
    }, [supabase]);


    React.useEffect(() => {
        try {
            // --- Top Categories ---
            const categoryCounts: { [key: string]: number } = {};
            products.forEach(p => {
                categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1; // Using product count as a proxy for views
            });
            const topCategoriesData = Object.entries(categoryCounts)
                .map(([name, views]) => ({ name, views }))
                .sort((a, b) => b.views - a.views)
                .slice(0, 5);

            // --- Top Sellers ---
            const sellerSales: { [key: string]: { sales: number; name: string, image?: string } } = {};
            orders.forEach(order => {
                order.items.forEach(item => {
                    sellerSales[item.product.sellerId] = sellerSales[item.product.sellerId] || { sales: 0, name: item.product.sellerName, image: allUsers.find(u => u.id === item.product.sellerId)?.image };
                    sellerSales[item.product.sellerId].sales += item.product.price * item.quantity;
                });
            });
            const topSellersData = Object.entries(sellerSales)
                .map(([id, data]) => ({ id, ...data, conversion: Math.floor(Math.random() * 20) + 5 })) // Mock conversion rate
                .sort((a, b) => b.sales - a.sales)
                .slice(0, 5);

            // --- User Drop-off Funnel (Mocked for now) ---
            const completedPurchase = orders.length;
            const startedCheckout = completedPurchase + Math.floor(Math.random() * 5);
            const addedToCart = startedCheckout + Math.floor(Math.random() * 10);
            const productView = addedToCart + Math.floor(Math.random() * 20);

            setAnalyticsData({
                topCategoriesData,
                topSellersData,
                conversionRate: productView > 0 ? (completedPurchase / productView) * 100 : 0,
                bounceRate: 0, // mock
                avgSessionDuration: '0m 0s', // mock
                newUsers: allUsers.length,
                userDropOff: {
                    productView,
                    addedToCart,
                    startedCheckout,
                    completedPurchase,
                }
            });

        } catch (e) {
            console.error("Failed to load analytics data", e);
        }
    }, [products, orders, allUsers]);

    const funnelTotal = analyticsData.userDropOff.productView;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-headline">Site Analytics</h1>
                    <p className="text-muted-foreground">Insights into platform performance and user engagement.</p>
                </div>
                <Button disabled>Download Reports</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <Percent className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analyticsData.conversionRate.toFixed(2)}%</div>
                        <p className="text-xs text-muted-foreground">Based on available data</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
                        <AreaChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analyticsData.bounceRate}%</div>
                        <p className="text-xs text-muted-foreground">No data from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Session Duration</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{analyticsData.avgSessionDuration}</div>
                        <p className="text-xs text-muted-foreground">No data from last month</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{analyticsData.newUsers}</div>
                        <p className="text-xs text-muted-foreground">This month</p>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Top Viewed Categories</CardTitle>
                        <CardDescription>Most popular product and service categories by page views.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {analyticsData.topCategoriesData.length > 0 ? (
                        <ChartContainer config={chartConfig} className="h-64 w-full">
                            <ResponsiveContainer>
                                <BarChart data={analyticsData.topCategoriesData} layout="vertical" margin={{ left: 10, right: 10 }}>
                                    <CartesianGrid horizontal={false} />
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={10} width={80} />
                                    <RechartsTooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                                    <Bar dataKey="views" layout="vertical" radius={4} fill="hsl(var(--primary))" />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-muted-foreground">
                                No category data yet.
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Top Searched Keywords</CardTitle>
                        <CardDescription>What users are searching for most on the platform.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Keyword</TableHead>
                                    <TableHead className="text-right">Searches</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={2} className="h-24 text-center">
                                        No search data yet.
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-6 lg:grid-cols-5">
                 <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Top Performing Sellers</CardTitle>
                        <CardDescription>Sellers with the highest sales volume and conversion rates.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Seller</TableHead>
                                    <TableHead>Sales</TableHead>
                                    <TableHead>Conversion Rate</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {analyticsData.topSellersData.length > 0 ? (
                                    analyticsData.topSellersData.map(seller => (
                                    <TableRow key={seller.id}>
                                        <TableCell className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={seller.image} />
                                                <AvatarFallback>{seller.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{seller.name}</span>
                                        </TableCell>
                                        <TableCell>KES {seller.sales.toLocaleString()}</TableCell>
                                        <TableCell>{seller.conversion}%</TableCell>
                                    </TableRow>
                                ))) : (
                                     <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            No seller data yet.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>User Drop-off Funnel</CardTitle>
                        <CardDescription>Where users exit the process from discovery to checkout.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><BarChartIcon className="h-4 w-4" /> Product View</p>
                                <p className="font-semibold">{analyticsData.userDropOff.productView}</p>
                            </div>
                            <Progress value={funnelTotal > 0 ? (analyticsData.userDropOff.productView / funnelTotal) * 100 : 0} />
                        </div>
                         <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                        <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><ShoppingCart className="h-4 w-4" /> Added to Cart</p>
                                <p className="font-semibold">{analyticsData.userDropOff.addedToCart}</p>
                            </div>
                            <Progress value={funnelTotal > 0 ? (analyticsData.userDropOff.addedToCart / funnelTotal) * 100 : 0} />
                        </div>
                        <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                        <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><ArrowRight className="h-4 w-4" /> Started Checkout</p>
                                <p className="font-semibold">{analyticsData.userDropOff.startedCheckout}</p>
                            </div>
                            <Progress value={funnelTotal > 0 ? (analyticsData.userDropOff.startedCheckout / funnelTotal) * 100 : 0} />
                        </div>
                         <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                         <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Completed Purchase</p>
                                <p className="font-semibold">{analyticsData.userDropOff.completedPurchase}</p>
                            </div>
                            <Progress value={funnelTotal > 0 ? (analyticsData.userDropOff.completedPurchase / funnelTotal) * 100 : 0} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
