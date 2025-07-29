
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
  SidebarTrigger,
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
  Bell,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useLoading } from '@/hooks/use-loading';
import AdminLayout from './admin/layout';
import type { UserRole } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { BottomNav } from '@/components/layout/bottom-nav';
import { useIsMobile } from '@/hooks/use-mobile';


function UserDashboardHeader() {
  const { user } = useAuth();
  return (
    <header className="flex items-center justify-between p-4 border-b h-16 sticky top-0 bg-background/95 backdrop-blur-sm z-10">
      <div className="md:hidden">
        <Logo />
      </div>
      <div className="hidden md:flex">
         <SidebarTrigger />
      </div>
      <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Notifications</span>
          </Button>
          <span className="text-sm capitalize hidden sm:inline">Welcome, {user?.name}!</span>
          <Avatar className="h-8 w-8">
              <AvatarImage src={user?.image} />
              <AvatarFallback>
                  {user?.name?.charAt(0) || <User className="h-4 w-4" />}
              </AvatarFallback>
          </Avatar>
      </div>
    </header>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authState, logout } = useAuth();
  const { startLoading } = useLoading();
  const isMobile = useIsMobile();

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

  const allRoles: UserRole[] = ['buyer', 'seller', 'affiliate', 'shylock', 'admin'];
  const nonAffiliateRoles: UserRole[] = ['buyer', 'seller', 'shylock'];

  const accountMenuItems = [
    { href: '/', label: 'Back to Home', icon: Home, roles: allRoles },
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, roles: allRoles },
    { href: '/dashboard/virtualpay', label: 'VirtualPay', icon: Wallet, roles: allRoles },
    { href: '/dashboard/orders', label: 'My Orders', icon: Package, roles: nonAffiliateRoles },
    { href: '/dashboard/loans', label: 'My Loans', icon: HandCoins, roles: nonAffiliateRoles },
    { href: '/dashboard/bookings', label: 'My Bookings', icon: Calendar, roles: nonAffiliateRoles },
    { href: '/dashboard/requests/post', label: 'Post a Request', icon: Megaphone, roles: allRoles },
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare, roles: allRoles },
    { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart, roles: nonAffiliateRoles },
    { href: '/dashboard/returns', label: 'Returns', icon: Undo2, roles: nonAffiliateRoles },
    { href: '/dashboard/spending', label: 'Spending', icon: AreaChart, roles: nonAffiliateRoles },
    { href: '/dashboard/rewards', label: 'Rewards', icon: Medal, roles: allRoles },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings, roles: allRoles },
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

  React.useEffect(() => {
    // Only redirect when auth check is complete and user is unauthenticated
    if (authState === 'unauthenticated') {
      router.replace('/login');
    }
  }, [authState, router]);

  if (authState === 'loading') {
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

  // If loading is done but we still have no user, it means they are unauthenticated.
  // The useEffect above will handle the redirect. We return a loader here to avoid content flash.
  if (!user) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="w-full max-w-md p-8 space-y-4">
            <h1 className='text-2xl font-headline text-center'>Redirecting to login...</h1>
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
            {shylockMenuItems.map((item) => {
              const isActive = (pathname === item.href) || (item.href !== '/' && pathname.startsWith(item.href) && item.href !== '/dashboard/shylock')
              return (
              <SidebarMenuItem key={item.href}>
                <a href={item.href} onClick={(e) => handleNavigate(e, item.href)}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </a>
              </SidebarMenuItem>
            )})}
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
        <UserDashboardHeader />
        <div className="p-4 md:p-8 pb-20 md:pb-8">{children}</div>
      </SidebarInset>
      {isMobile && <BottomNav />}
    </SidebarProvider>
    )
  }

  const filteredAccountMenu = accountMenuItems.filter(item => item.roles.includes(user.role));

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">My Account</p>
          <SidebarMenu>
            {filteredAccountMenu.map((item) => {
              const isActive = (pathname === item.href) || (item.href !== '/' && pathname.startsWith(item.href) && item.href !== '/dashboard')
              return (
              <SidebarMenuItem key={item.href}>
                <a href={item.href} onClick={(e) => handleNavigate(e, item.href)}>
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </a>
              </SidebarMenuItem>
            )})}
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
        <UserDashboardHeader />
        <div className="p-4 md:p-8 pb-20 md:pb-8">{children}</div>
      </SidebarInset>
      {isMobile && <BottomNav />}
    </SidebarProvider>
  );
}
