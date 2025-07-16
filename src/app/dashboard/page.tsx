'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, DollarSign, Users, ShoppingCart, Wallet } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  
  if (!user) {
    return null; // or a loading state
  }

  const isSellerType = user.role === 'seller' || user.role === 'affiliate' || user.role === 'shylock';
  
  const totalLoanAmount = user.loans
    ?.filter(loan => loan.status === 'unpaid')
    .reduce((acc, loan) => acc + loan.amount * 1.10, 0) || 0; // Assuming 10% interest for display

  // Buyer-specific view
  if (user.role === 'buyer') {
    return (
       <div>
        <h1 className="text-3xl font-bold font-headline mb-8">Dashboard Overview</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">No orders placed yet.</p>
            </CardContent>
          </Card>
        </div>
         <div className="mt-10">
           <Card>
              <CardHeader>
                  <CardTitle className="font-headline">Quick Actions</CardTitle>
                  <CardDescription>Manage your account.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                  <Button asChild>
                      <Link href="/dashboard/orders">View My Orders</Link>
                  </Button>
                  <Button variant="secondary" asChild>
                      <Link href="/dashboard/settings">Account Settings</Link>
                  </Button>
              </CardContent>
           </Card>
        </div>
      </div>
    )
  }

  // Seller, Affiliate, Shylock view
  return (
    <div>
      <h1 className="text-3xl font-bold font-headline mb-8">Dashboard Overview</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 0.00</div>
            <p className="text-xs text-muted-foreground">No revenue this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No sales this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 0.00</div>
            <p className="text-xs text-muted-foreground">No active loans</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
         <Card>
            <CardHeader>
                <CardTitle className="font-headline">Quick Actions</CardTitle>
                <CardDescription>Get started with common tasks.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
                <Button asChild>
                    <Link href="/sell">List a new product</Link>
                </Button>
                <Button variant="secondary" asChild>
                    <Link href="/dashboard/affiliate">View Affiliate Stats</Link>
                </Button>
                <Button variant="secondary" asChild>
                    <Link href="/dashboard/shylock">Manage Loans</Link>
                </Button>
                 <Button variant="secondary" asChild>
                    <Link href="/dashboard/seller">View My Products</Link>
                </Button>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
