
'use client';

import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/logo';
import {
  LayoutDashboard,
  ShoppingBag,
  HandCoins,
  Link as LinkIcon,
  User,
  LogOut,
  Settings,
  Package,
  Heart,
  Undo2,
  AreaChart,
  Medal,
  Wallet,
  Calendar,
  MessageSquare,
  Users as UsersIcon,
  Megaphone,
  PlusCircle,
  Users,
  FileCheck2,
  Clock,
  BarChart2,
  Home,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useLoading } from '@/hooks/use-loading';
import { Header } from '@/components/layout/header';
import AdminLayout from './admin/layout';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { startLoading } = useLoading();
  const [isCheckingAuth, setIsCheckingAuth] = React.useState(true);

  React.useEffect(() => {
    const authStatus = typeof window !== 'undefined' ? localStorage.getItem('isLoggedIn') : null;
    if (authStatus !== 'true') {
      router.replace('/login');
    } else {
      setIsCheckingAuth(false);
    }
  }, [router, user]);

  const handleNavigate = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (pathname === href) return; // Don't trigger on same page
    startLoading();
    setTimeout(() => {
      router.push(href);
    }, 500);
  };
  
  const handleLogout = () => {
    startLoading();
    setTimeout(() => {
      logout();
    }, 500);
  };

  const accountMenuItems = [
    { href: '/', label: 'Back to Home', icon: Home },
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/virtualpay', label: 'VirtualPay', icon: Wallet },
    { href: '/dashboard/orders', label: 'My Orders', icon: Package },
    { href: '/dashboard/loans', label: 'My Loans', icon: HandCoins },
    { href: '/dashboard/bookings', label: 'My Bookings', icon: Calendar },
    { href: '/dashboard/requests/post', label: 'Post a Request', icon: Megaphone },
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
    { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
    { href: '/dashboard/returns', label: 'Returns', icon: Undo2 },
    { href: '/dashboard/spending', label: 'Spending', icon: AreaChart },
    { href: '/dashboard/rewards', label: 'Rewards', icon: Medal },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const programMenuItems = user?.role === 'buyer'
    ? []
    : [
      { href: '/dashboard/seller', label: 'Seller Hub', icon: ShoppingBag, role: 'seller' },
      { href: '/dashboard/alliances', label: 'My Alliances', icon: UsersIcon, role: 'seller' },
      { href: '/dashboard/affiliate', label: 'Affiliate Program', icon: LinkIcon, role: 'affiliate' },
      { href: '/dashboard/shylock', label: 'Lending Program', icon: HandCoins, role: 'shylock' },
    ].filter(link => link.role === user?.role);

  const shylockMenuItems = [
    { href: '/', label: 'Back to Home', icon: Home },
    { href: '/dashboard/shylock', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/shylock/create-package', label: 'Create Lending Package', icon: PlusCircle },
    { href: '/dashboard/shylock/borrower-requests', label: 'Borrower Requests', icon: Users },
    { href: '/dashboard/shylock/approved-loans', label: 'Approved Loans', icon: FileCheck2 },
    { href: '/dashboard/shylock/repayment-tracking', label: 'Repayment Tracking', icon: Clock },
    { href: '/dashboard/shylock/credit-scoring', label: 'Credit Scoring', icon: BarChart2 },
    { href: '/dashboard/shylock/messages', label: 'Inbox', icon: MessageSquare },
    { href: '/dashboard/shylock/reports', label: 'Reports & Earnings', icon: AreaChart },
    { href: '/dashboard/shylock/settings', label: 'Settings', icon: Settings },
  ]
    
  const isAdmin = user?.role === 'admin';

  if (isCheckingAuth || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="w-full max-w-md p-8 space-y-4">
            <h1 className='text-2xl font-headline text-center'>Authenticating...</h1>
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <AdminLayout>
        {children}
      </AdminLayout>
    );
  }
  
  if (user.role === 'shylock') {
    return (
      <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">Lending Panel</p>
          <SidebarMenu>
            {shylockMenuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <a href={item.href} onClick={(e) => handleNavigate(e, item.href)}>
                  <SidebarMenuButton
                    isActive={pathname === item.href || (item.href !== '/dashboard/shylock' && item.href !== '/' && pathname.startsWith(item.href))}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </a>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="mt-auto">
          <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Logout" onClick={handleLogout}>
                    <LogOut />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <Header/>
        <div className="p-4 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
    )
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">My Account</p>
          <SidebarMenu>
            {accountMenuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <a href={item.href} onClick={(e) => handleNavigate(e, item.href)}>
                  <SidebarMenuButton
                    isActive={pathname === item.href || (item.href !== '/dashboard' && item.href !== '/' && pathname.startsWith(item.href))}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </a>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          
          {programMenuItems.length > 0 && (
            <>
              <SidebarSeparator className="my-4" />
              <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">Programs</p>
              <SidebarMenu>
                {programMenuItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <a href={item.href} onClick={(e) => handleNavigate(e, item.href)}>
                      <SidebarMenuButton
                        isActive={pathname.startsWith(item.href)}
                        tooltip={item.label}
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </a>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </>
          )}

        </SidebarContent>
        <SidebarFooter className="mt-auto">
          <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton tooltip="Logout" onClick={handleLogout}>
                    <LogOut />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <Header/>
        <div className="p-4 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
