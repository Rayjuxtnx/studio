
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
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/logo';
import {
  LayoutDashboard,
  ShoppingBag,
  User,
  LogOut,
  Settings,
  MessageSquare,
  Users as UsersIcon,
  Landmark,
  Flag,
  BarChart,
  Store,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useLoading } from '@/hooks/use-loading';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { startLoading } = useLoading();
  
  const handleNavigate = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (pathname === href) return;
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
    
  const adminMenuConfig: { [key: string]: { href: string; label: string; icon: React.ElementType }[] } = {
    super_admin: [
        { href: '/dashboard/admin/overview', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/admin/users', label: 'Users', icon: UsersIcon },
        { href: '/dashboard/admin/listings', label: 'Listings', icon: ShoppingBag },
        { href: '/dashboard/admin/marketplaces', label: 'Marketplaces', icon: Store },
        { href: '/dashboard/admin/alliances', label: 'Alliances', icon: Shield },
        { href: '/dashboard/admin/messages', label: 'Messages', icon: MessageSquare },
        { href: '/dashboard/admin/payments', label: 'Payments', icon: Landmark },
        { href: '/dashboard/admin/reports', label: 'Reports', icon: Flag },
        { href: '/dashboard/admin/analytics', label: 'Analytics', icon: BarChart },
        { href: '/dashboard/admin/security', label: 'Security', icon: ShieldAlert },
        { href: '/dashboard/admin/settings', label: 'System Settings', icon: Settings },
    ],
    moderator: [
        { href: '/dashboard/admin/listings', label: 'Listings', icon: ShoppingBag },
        { href: '/dashboard/admin/alliances', label: 'Alliances', icon: Shield },
        { href: '/dashboard/admin/reports', label: 'Reports', icon: Flag },
        { href: '/dashboard/admin/messages', label: 'Messages', icon: MessageSquare },
    ],
    finance_admin: [
        { href: '/dashboard/admin/payments', label: 'Payments', icon: Landmark },
    ],
    kyc_verifier: [
        { href: '/dashboard/admin/users', label: 'User KYC', icon: UsersIcon },
    ],
    support_agent: [
        { href: '/dashboard/admin/messages', label: 'Support Inbox', icon: MessageSquare },
        { href: '/dashboard/admin/users', label: 'Users', icon: UsersIcon },
    ]
  };
  
  const adminMenuItems = adminMenuConfig[user?.role as keyof typeof adminMenuConfig] || [];
  
  return (
    <SidebarProvider>
        <Sidebar>
            <SidebarHeader><Logo /></SidebarHeader>
            <SidebarContent>
                <p className="text-xs text-muted-foreground font-semibold uppercase px-4 pt-2 pb-1">Admin Panel</p>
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
            <header className="flex items-center justify-between p-4 border-b h-16">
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
            <div className="p-4 md:p-8 bg-muted/40 min-h-[calc(100vh-4rem)]">{children}</div>
        </SidebarInset>
    </SidebarProvider>
  );
}
