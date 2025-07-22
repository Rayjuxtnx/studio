
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Wallet, ShoppingCart, Clock, ArrowUpFromLine, ArrowDownToLine, Megaphone } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import type { Order, User } from '@/lib/types';
import { useOrders } from '@/hooks/use-orders';

type Transaction = {
  id: string;
  userId: string;
  amount: number;
  type: 'Top-up' | 'Withdrawal' | 'Purchase' | 'Transfer';
  status: 'Pending' | 'Completed' | 'Failed';
};

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const { orders } = useOrders(); // all orders
  const [stats, setStats] = React.useState({
    totalOrders: 0,
    pendingRecharge: 0,
    pendingWithdrawal: 0,
  });
  
  React.useEffect(() => {
    if (user) {
      try {
        const storedTransactions: Transaction[] = JSON.parse(localStorage.getItem('transactions') || '[]');
        const userTransactions = storedTransactions.filter(t => t.userId === user.id);
        
        const pendingRecharge = userTransactions
          .filter(t => t.type === 'Top-up' && t.status === 'Pending')
          .reduce((sum, t) => sum + t.amount, 0);

        const pendingWithdrawal = userTransactions
          .filter(t => t.type === 'Withdrawal' && t.status === 'Pending')
          .reduce((sum, t) => sum + t.amount, 0);

        const myOrders = orders.filter(order => order.buyerId === user.id);

        setStats({
          totalOrders: myOrders.length,
          pendingRecharge,
          pendingWithdrawal,
        });

      } catch (e) {
        console.error("Failed to load dashboard stats", e);
      }
    }
  }, [user, orders]);
  
  if (!user) {
    return null; // or a loading state
  }
  
  const totalLoanAmount = user.loans
    ?.filter(loan => loan.status === 'unpaid')
    .reduce((acc, loan) => acc + loan.amount * 1.10, 0) || 0;

  return (
      <div>
      <h1 className="text-3xl font-bold font-headline mb-8">Dashboard Overview</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">VirtualPay Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {(user.walletBalance || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Your available account balance.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Loans</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES {totalLoanAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total amount due for repayment.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-muted-foreground">All your placed orders.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Transactions</CardTitle>
             <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <ArrowUpFromLine className="h-4 w-4 text-green-500" />
                        <span>Recharge</span>
                    </div>
                    <span className="font-semibold">KES {stats.pendingRecharge.toLocaleString()}</span>
                </div>
                 <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <ArrowDownToLine className="h-4 w-4 text-red-500" />
                        <span>Withdrawal</span>
                    </div>
                    <span className="font-semibold">KES {stats.pendingWithdrawal.toLocaleString()}</span>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
        <div className="mt-10">
          <Card>
            <CardHeader>
                <CardTitle className="font-headline">Quick Actions</CardTitle>
                <CardDescription>Manage your account and post your needs.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
                <Button asChild>
                    <Link href="/dashboard/orders">View My Orders</Link>
                </Button>
                <Button variant="secondary" asChild>
                    <Link href="/dashboard/requests/post">
                        <Megaphone className="mr-2 h-4 w-4" />
                        Post a Request
                    </Link>
                </Button>
                 <Button variant="outline" asChild>
                    <Link href="/dashboard/settings">Account Settings</Link>
                </Button>
            </CardContent>
          </Card>
      </div>
    </div>
  )
}
