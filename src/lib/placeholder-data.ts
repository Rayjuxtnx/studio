// This file contains placeholder data that is used throughout the application.
// In a production environment, this data would be fetched from a database or API.

import type { User, Product, Order, Report, Transaction, PublicRequest, Post, UserLoan, LendingPackage, LoanRequest, Notification } from '@/lib/types';
import { Briefcase, Building, Clock, Globe, Heart, Users, PackageCheck, XCircle, ShoppingCart, CheckCircle } from 'lucide-react';


// --- Sample Users ---
export const allUsers: User[] = [];

// --- Sample Products ---
export const allProducts: Product[] = [];


// --- src/app/about/page.tsx ---
export const teamMembers = [
    { name: 'Philip Otirno Onyango', role: 'Founder and Developer', image: 'https://placehold.co/100x100.png', 'data-ai-hint': 'man portrait tech' },
]

export const values = [
    { icon: Users, title: 'Empowerment', description: 'Providing tools and opportunities for individuals and businesses to thrive in the digital economy.' },
    { icon: Globe, title: 'Unity', description: 'Connecting the continent by breaking down digital and physical barriers to trade and collaboration.' },
    { icon: Heart, title: 'Trust', description: 'Building a secure and reliable platform where every transaction is handled with integrity and care.' },
    { icon: Building, title: 'Innovation', description: 'Continuously developing new solutions to meet the unique challenges and opportunities of the African market.' },
]

// --- src/app/blog/page.tsx ---
export const allPosts: any[] = [];

// --- src/app/careers/page.tsx ---
export const jobOpenings: any[] = [];

// --- src/app/dashboard/admin/advertising/page.tsx ---
export const mockCampaigns: any[] = [];

// --- src/app/dashboard/admin/alliances/page.tsx ---
export const mockAlliances: any[] = [];

// --- src/app/dashboard/admin/security/page.tsx ---
export const mockLogs: any[] = [];
export const mockBlockedIPs: any[] = [];

// --- src/app/dashboard/alliances/page.tsx ---
export const mockUserAlliances: any[] = [];

export const mockDiscoverAlliances: any[] = [];

// --- src/app/dashboard/bookings/page.tsx ---
export const mockBookings: any[] = [];

// --- src/app/dashboard/returns/page.tsx ---
export const mockReturns: any[] = [];

// --- src/app/dashboard/shylock/messages/page.tsx ---
export const mockConversations: any[] = [];
export const mockMessages: any = {};

// --- src/app/dashboard/shylock/repayment-tracking/page.tsx ---
export const mockRepayments: any[] = [];

// --- src/app/jobs/page.tsx ---
export const freelancers: any[] = [];

// --- src/app/dashboard/seller/page.tsx ---
export const mockNotificationsData: Notification[] = [];

// --- /src/app/dashboard/spending/page.tsx ---
export const monthlySpending: any[] = [];
export const categorySpending: any[] = [];
