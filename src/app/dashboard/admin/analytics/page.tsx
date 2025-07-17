
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AreaChart, BarChart, FileSearch, TrendingUp, Users, ShoppingCart, Percent, MousePointerClick, Search, ArrowRight, ArrowDown } from 'lucide-react';
import { Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';

const topCategoriesData = [
    { name: 'Fashion', views: 1872, color: 'hsl(var(--chart-1))' },
    { name: 'Electronics', views: 1530, color: 'hsl(var(--chart-2))' },
    { name: 'Home Decor', views: 1245, color: 'hsl(var(--chart-3))' },
    { name: 'Art', views: 980, color: 'hsl(var(--chart-4))' },
    { name: 'Jewelry', views: 750, color: 'hsl(var(--chart-5))' },
];

const topKeywordsData = [
    { keyword: 'ankara dress', searches: 2450 },
    { keyword: 'iphone', searches: 1890 },
    { keyword: 'beaded necklace', searches: 1532 },
    { keyword: 'leather sandals', searches: 1201 },
    { keyword: 'wall art', searches: 987 },
];

const topSellersData = [
    { id: 'user_2', name: 'Amina Diallo', image: 'https://placehold.co/100x100.png', sales: 150000, conversion: 12 },
    { id: 'user_3', name: 'Folake Adebayo', image: 'https://placehold.co/100x100.png', sales: 125000, conversion: 10 },
    { id: 'user_4', name: 'Zola Nkosi', image: 'https://placehold.co/100x100.png', sales: 98000, conversion: 8 },
];

const chartConfig = {
    views: { label: "Views" },
    searches: { label: "Searches" },
    ...topCategoriesData.reduce((acc, { name, color }) => ({ ...acc, [name]: { color } }), {})
};

export default function AdminAnalyticsPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-headline">Site Analytics</h1>
                    <p className="text-muted-foreground">Insights into platform performance and user engagement.</p>
                </div>
                <Button>Download Reports</Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                        <Percent className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">3.1%</div>
                        <p className="text-xs text-muted-foreground">+0.5% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
                        <AreaChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">28.4%</div>
                        <p className="text-xs text-muted-foreground">-2% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg. Session Duration</CardTitle>
                        <MousePointerClick className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">4m 32s</div>
                        <p className="text-xs text-muted-foreground">+12s from last month</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">New Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+1,234</div>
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
                        {topCategoriesData.length > 0 ? (
                        <ChartContainer config={chartConfig} className="h-64 w-full">
                            <ResponsiveContainer>
                                <BarChart data={topCategoriesData} layout="vertical" margin={{ left: 10, right: 10 }}>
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
                                {topKeywordsData.length > 0 ? (
                                    topKeywordsData.map(item => (
                                    <TableRow key={item.keyword}>
                                        <TableCell className="font-medium">{item.keyword}</TableCell>
                                        <TableCell className="text-right">{item.searches.toLocaleString()}</TableCell>
                                    </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center">
                                            No search data yet.
                                        </TableCell>
                                    </TableRow>
                                )}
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
                                {topSellersData.length > 0 ? (
                                    topSellersData.map(seller => (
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
                                <p className="font-medium flex items-center gap-2"><Search className="h-4 w-4" /> Product View</p>
                                <p className="font-semibold">100%</p>
                            </div>
                            <Progress value={100} />
                        </div>
                         <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                        <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><ShoppingCart className="h-4 w-4" /> Added to Cart</p>
                                <p className="font-semibold">65%</p>
                            </div>
                            <Progress value={65} />
                        </div>
                        <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                        <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><ArrowRight className="h-4 w-4" /> Started Checkout</p>
                                <p className="font-semibold">25%</p>
                            </div>
                            <Progress value={25} />
                        </div>
                         <div className="pl-4 flex justify-center"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>
                         <div className="space-y-1">
                             <div className="flex items-center justify-between text-sm">
                                <p className="font-medium flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Completed Purchase</p>
                                <p className="font-semibold">15%</p>
                            </div>
                            <Progress value={15} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
