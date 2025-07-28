
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Eye, PackageCheck, Search } from 'lucide-react';
import type { Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from '@/components/ui/dropdown-menu';

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Completed: 'default',
  Shipped: 'secondary',
  Pending: 'outline',
  Cancelled: 'destructive',
};

export default function AdminOrdersPage() {
    const { toast } = useToast();
    const [allOrders, setAllOrders] = React.useState<Order[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');

    const loadOrders = () => {
         try {
            const ordersFromStorage = localStorage.getItem('orders');
            if (ordersFromStorage) {
                setAllOrders(JSON.parse(ordersFromStorage).sort((a: Order, b: Order) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            }
        } catch (error) {
            console.error("Failed to load orders from storage", error);
        }
    };
    
    React.useEffect(() => {
        loadOrders();
    }, []);

    const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
        const updatedOrders = allOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
        setAllOrders(updatedOrders);
        localStorage.setItem('orders', JSON.stringify(updatedOrders));
        toast({
            title: `Order Updated`,
            description: `Order #${orderId} has been marked as ${newStatus}.`,
        });
    };
    
    const filteredOrders = allOrders.filter(order => 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.buyerName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const OrderActionsDropdown = ({ order }: { order: Order }) => (
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem disabled>
                    <Eye className="mr-2 h-4 w-4" /> View Details
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                        <PackageCheck className="mr-2 h-4 w-4" />
                        Update Status
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Pending')}>Pending</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Shipped')}>Shipped</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Completed')}>Completed</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.id, 'Cancelled')}>Cancelled</DropdownMenuItem>
                    </DropdownMenuSubContent>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    const OrdersTable = ({ orders, isMobile = false }: { orders: Order[], isMobile?: boolean }) => {
        if (isMobile) {
            return (
                <div className="space-y-4">
                    {orders.length > 0 ? (
                        orders.map((order) => (
                            <Card key={order.id}>
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div className="flex-1 space-y-1">
                                        <p className="font-semibold font-mono">{order.id}</p>
                                        <p className="text-sm text-muted-foreground">{order.buyerName}</p>
                                        <p className="text-xs text-muted-foreground">KES {order.subtotal.toLocaleString()}</p>
                                        <Badge variant={statusVariantMap[order.status] || 'default'}>{order.status}</Badge>
                                    </div>
                                    <OrderActionsDropdown order={order} />
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <div className="text-center py-10">No orders match your search.</div>
                    )}
                </div>
            );
        }

        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Order</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.length > 0 ? (
                        orders.map((order) => (
                            <TableRow key={order.id}>
                                <TableCell>
                                    <div className="font-medium font-mono">{order.id}</div>
                                    <div className="text-sm text-muted-foreground">{order.buyerName}</div>
                                </TableCell>
                                <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                                <TableCell>KES {order.subtotal.toLocaleString()}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[order.status] || 'default'}>{order.status}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                   <OrderActionsDropdown order={order} />
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No orders match your search.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        );
    };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Order Management</h1>
            <p className="text-muted-foreground">View and manage all orders placed on the platform.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
            <Tabs defaultValue="all">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 md:p-6">
                    <TabsList>
                        <TabsTrigger value="all">All Orders</TabsTrigger>
                        <TabsTrigger value="pending">Pending</TabsTrigger>
                        <TabsTrigger value="shipped">Shipped</TabsTrigger>
                        <TabsTrigger value="completed">Completed</TabsTrigger>
                    </TabsList>
                     <div className="w-full md:w-auto md:max-w-sm">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search by Order ID or Customer..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                <TabsContent value="all" className="mt-0">
                    <div className="md:hidden p-4"><OrdersTable orders={filteredOrders} isMobile /></div>
                    <div className="hidden md:block"><OrdersTable orders={filteredOrders} /></div>
                </TabsContent>
                <TabsContent value="pending" className="mt-0">
                    <div className="md:hidden p-4"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Pending')} isMobile /></div>
                    <div className="hidden md:block"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Pending')} /></div>
                </TabsContent>
                <TabsContent value="shipped" className="mt-0">
                     <div className="md:hidden p-4"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Shipped')} isMobile /></div>
                    <div className="hidden md:block"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Shipped')} /></div>
                </TabsContent>
                <TabsContent value="completed" className="mt-0">
                    <div className="md:hidden p-4"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Completed')} isMobile /></div>
                     <div className="hidden md:block"><OrdersTable orders={filteredOrders.filter(o => o.status === 'Completed')} /></div>
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
