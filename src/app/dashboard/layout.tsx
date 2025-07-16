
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
  SidebarTrigger,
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
  Shield,
  MessageSquare,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLoading } from '@/hooks/use-loading';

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

  const allAccountItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/virtualpay', label: 'VirtualPay', icon: Wallet },
    { href: '/dashboard/orders', label: 'My Orders', icon: Package },
    { href: '/dashboard/bookings', label: 'My Bookings', icon: Calendar },
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
    { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
    { href: '/dashboard/returns', label: 'Returns', icon: Undo2 },
    { href: '/dashboard/spending', label: 'Spending', icon: AreaChart },
    { href: '/dashboard/rewards', label: 'Rewards', icon: Medal },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const allProgramItems = [
    { href: '/dashboard/seller', label: 'Seller Hub', icon: ShoppingBag, role: 'seller' },
    { href: '/dashboard/alliances', label: 'My Alliances', icon: Users, role: 'seller' },
    { href: '/dashboard/affiliate', label: 'Affiliate Program', icon: LinkIcon, role: 'affiliate' },
    { href: '/dashboard/shylock', label: 'Lending Program', icon: HandCoins, role: 'shylock' },
  ];
  
  const adminMenuItems = [
    { href: '/dashboard/admin', label: 'Admin Panel', icon: Shield, role: 'admin' },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const accountMenuItems = (user?.role === 'buyer' || user?.role === 'admin')
    ? allAccountItems
    : allAccountItems;

  const programMenuItems = user?.role === 'buyer'
    ? []
    : allProgramItems.filter(link => link.role === user?.role);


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

  if (user.role === 'admin') {
     return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader><Logo /></SidebarHeader>
                <SidebarContent>
                    <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">Admin</p>
                    <SidebarMenu>
                    {adminMenuItems.map((item) => (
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
                <header className="flex items-center justify-between p-4 border-b">
                <SidebarTrigger />
                <div className="flex items-center gap-4">
                    <span className="text-sm capitalize">Welcome, {user?.name}!</span>
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user?.image} />
                        <AvatarFallback>
                            {user?.name?.charAt(0) || <User className="h-4 w-4" />}
                        </AvatarFallback>
                    </Avatar>
                </div>
                </header>
                <div className="p-4 md:p-8">{children}</div>
            </SidebarInset>
        </SidebarProvider>
    );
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
                    isActive={pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))}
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
        <header className="flex items-center justify-between p-4 border-b">
          <SidebarTrigger />
           <div className="flex items-center gap-4">
              <span className="text-sm capitalize">Welcome, {user?.name}!</span>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.image} />
                <AvatarFallback>
                    {user?.name?.charAt(0) || <User className="h-4 w-4" />}
                </AvatarFallback>
            </Avatar>
           </div>
        </header>
        <div className="p-4 md:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
