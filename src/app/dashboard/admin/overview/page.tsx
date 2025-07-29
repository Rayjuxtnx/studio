
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Activity, CreditCard, DollarSign, Users, ArrowUpRight, ShieldAlert } from 'lucide-react';
import type { User, Order, Report } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { createClient } from '@/lib/supabase/client';

export default function AdminOverviewPage() {
    const supabase = createClient();
    const [stats, setStats] = React.useState({
        totalRevenue: 0,
        subscriptions: 0,
        totalUsers: 0,
        pendingVerifications: 0,
        reportedListings: 0,
        flaggedUsers: 0,
    });
    const [recentSales, setRecentSales] = React.useState<Order[]>([]);
    const [recentUsers, setRecentUsers] = React.useState<User[]>([]);
    const [salesData, setSalesData] = React.useState<any[]>([]);

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: users, error: usersError } = await supabase.from('users').select('*');
                if (usersError) throw usersError;
                
                const { data: orders, error: ordersError } = await supabase.from('orders').select('*');
                if (ordersError) throw ordersError;

                const { data: reports, error: reportsError } = await supabase.from('reports').select('*', { count: 'exact' }).eq('status', 'Pending');
                if (reportsError) throw reportsError;

                const totalRevenue = orders.reduce((sum, order) => sum + order.subtotal, 0);
                const subscriptions = (users.filter(u => u.subscription_end_date).length * 500); // Assuming 500 KES per sub
                
                setStats({
                    totalRevenue,
                    subscriptions,
                    totalUsers: users.length,
                    pendingVerifications: users.filter(u => u.kyc?.status === 'pending').length,
                    reportedListings: reports.filter(r => r.type === 'Listing' || r.type === 'Product').length,
                    flaggedUsers: reports.filter(r => r.type === 'User').length,
                });

                setRecentSales(orders.slice(0, 5));
                setRecentUsers(users.slice(-5).reverse());

                const weeklySales = Array.from({ length: 7 }).map((_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    const dateString = date.toISOString().split('T')[0];
                    
                    const dailySales = orders
                        .filter(order => order.date.startsWith(dateString))
                        .reduce((sum, order) => sum + order.subtotal, 0);

                    return {
                        name: date.toLocaleDateString('en-US', { weekday: 'short' }),
                        total: dailySales,
                    };
                }).reverse();

                setSalesData(weeklySales);

            } catch (error) {
                console.error("Failed to load admin data from supabase", error);
            }
        }
        fetchData();
    }, [supabase]);

    const chartConfig = {
        total: {
            label: "Sales",
            color: "hsl(var(--primary))",
        },
    };

    return (
        <main className="flex flex-1 flex-col gap-4 md:gap-8">
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">KES {stats.totalRevenue.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+0% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Subscriptions</CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">KES {stats.subscriptions.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">+0 from last month</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.totalUsers}</div>
                        <p className="text-xs text-muted-foreground">+0 from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">+{stats.pendingVerifications}</div>
                        <p className="text-xs text-muted-foreground">New KYC requests to review</p>
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldAlert /> Alerts</CardTitle>
                    <CardDescription>Urgent items requiring your attention.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                     <Alert variant="destructive">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertTitle>Reported Items</AlertTitle>
                        <AlertDescription>
                            {stats.reportedListings > 0 ? (
                                <>
                                <span className="font-bold">{stats.reportedListings}</span> listings have been reported by users.
                                <Button asChild variant="link" className="p-0 h-auto ml-2">
                                    <Link href="/dashboard/admin/reports">Review Now</Link>
                                </Button>
                                </>
                            ) : (
                                "No new reported listings."
                            )}
                        </AlertDescription>
                    </Alert>
                    <Alert>
                        <ShieldAlert className="h-4 w-4" />
                        <AlertTitle>Flagged Users</AlertTitle>
                        <AlertDescription>
                             {stats.flaggedUsers > 0 ? (
                                <>
                                <span className="font-bold">{stats.flaggedUsers}</span> users have been flagged for suspicious activity.
                                <Button asChild variant="link" className="p-0 h-auto ml-2">
                                    <Link href="/dashboard/admin/reports">Investigate</Link>
                                </Button>
                                </>
                            ) : (
                                "No newly flagged users."
                            )}
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
            <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
                <Card className="xl:col-span-2">
                    <CardHeader>
                        <CardTitle>Transactions</CardTitle>
                        <CardDescription>Recent transactions from your store.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ChartContainer config={chartConfig} className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={salesData}>
                                    <XAxis
                                        dataKey="name"
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#888888"
                                        fontSize={12}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `KES ${value / 1000}k`}
                                    />
                                    <Bar
                                        dataKey="total"
                                        fill="hsl(var(--primary))"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartContainer>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center">
                        <div className="grid gap-2">
                            <CardTitle>Recent Signups</CardTitle>
                            <CardDescription>New users who recently joined.</CardDescription>
                        </div>
                        <Button asChild size="sm" className="ml-auto gap-1">
                            <Link href="/dashboard/admin/users">
                                View All
                                <ArrowUpRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="grid gap-8">
                        {recentUsers.length > 0 ? recentUsers.map(user => (
                             <div key={user.id} className="flex items-center gap-4">
                                <Avatar className="hidden h-9 w-9 sm:flex">
                                    <AvatarImage src={user.image} alt={user.name} />
                                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="grid gap-1">
                                    <p className="text-sm font-medium leading-none">{user.name}</p>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                </div>
                                <div className="ml-auto font-medium capitalize">
                                     <Badge variant={user.role === 'seller' ? 'default' : 'secondary'}>{user.role}</Badge>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center text-sm text-muted-foreground">No recent signups.</div>
                        )}
                    </CardContent>
                </Card>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>An overview of the latest orders placed on the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Customer</TableHead>
                                <TableHead className="hidden sm:table-cell">Type</TableHead>
                                <TableHead className="hidden sm:table-cell">Status</TableHead>
                                <TableHead className="hidden md:table-cell">Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {recentSales.length > 0 ? recentSales.map(order => (
                                <TableRow key={order.id}>
                                    <TableCell>
                                        <div className="font-medium">{order.buyerName}</div>
                                        <div className="hidden text-sm text-muted-foreground md:inline">
                                            {order.buyerId}
                                        </div>
                                    </TableCell>
                                    <TableCell className="hidden sm:table-cell capitalize">{order.paymentMethod.replace('_', ' ')}</TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                        <Badge className="text-xs" variant={order.status === 'Completed' ? 'default' : 'secondary'}>
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        {new Date(order.date).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell className="text-right">KES {order.subtotal.toLocaleString()}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">No recent orders.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </main>
    )
}
