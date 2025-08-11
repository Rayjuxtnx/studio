// This file contains placeholder data that is used throughout the application.
// In a production environment, this data would be fetched from a database or API.

import type { User, Product, Order, Report, Transaction, PublicRequest, Post, UserLoan, LendingPackage, LoanRequest, Notification } from '@/lib/types';
import { Briefcase, Building, Clock, Globe, Heart, Users, PackageCheck, XCircle, ShoppingCart, CheckCircle } from 'lucide-react';


// --- Sample Users ---
export const allUsers: User[] = [
  {
    id: 'user_1',
    name: 'Adjoa Creations',
    email: 'adjoa@example.com',
    role: 'seller',
    status: 'active',
    image: 'https://placehold.co/100x100.png',
    createdAt: new Date().toISOString(),
    kyc: { status: 'verified', businessStatus: 'verified' },
    businessName: 'Adjoa Creations',
    bio: 'Handcrafted goods from the heart of Ghana. We specialize in authentic Kente cloth and recycled glass beads, celebrating our rich heritage.',
    location: 'Accra, Ghana',
    sellerCategory: 'Product Vendor',
    walletBalance: 15200,
    subscriptionEndDate: new Date(new Date().setDate(new Date().getDate() + 25)).toISOString(),
    adSubscriptionEndDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
  },
  {
    id: 'user_2',
    name: 'Yirgacheffe Gold',
    email: 'yirgacheffe@example.com',
    role: 'seller',
    status: 'active',
    image: 'https://placehold.co/100x100.png',
    createdAt: new Date().toISOString(),
    kyc: { status: 'pending' },
    businessName: 'Yirgacheffe Gold',
    bio: 'Premium, single-origin organic coffee beans sourced directly from the Yirgacheffe region of Ethiopia. Experience the true taste of Africa.',
    location: 'Addis Ababa, Ethiopia',
    sellerCategory: 'Product Vendor',
    walletBalance: 8500,
    subscriptionEndDate: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), // Expired
  },
  {
    id: 'user_3',
    name: 'Akinyi Mwangi',
    email: 'akinyi@example.com',
    role: 'buyer',
    status: 'active',
    image: 'https://placehold.co/100x100.png',
    createdAt: new Date().toISOString(),
    walletBalance: 500,
  },
   {
    id: 'user_4',
    name: 'Kofi Finance',
    email: 'kofi@example.com',
    role: 'shylock',
    status: 'active',
    image: 'https://placehold.co/100x100.png',
    createdAt: new Date().toISOString(),
    kyc: { shylockStatus: 'verified' },
    businessName: 'Kofi Finance Solutions',
    bio: 'Providing fast and reliable capital for small businesses and sellers on the platform. Let us help you grow.',
    location: 'Lagos, Nigeria',
    walletBalance: 500000,
    lendingPackages: [
       {
            id: 'pkg_kofi_01',
            lenderId: 'user_4',
            lenderName: 'Kofi Finance Solutions',
            packageName: 'Small Business Starter',
            minAmount: 10000,
            maxAmount: 100000,
            interestRate: 12,
            repaymentPeriodDays: 60,
            description: 'Ideal for new sellers looking to stock up on inventory.',
            createdAt: new Date().toISOString()
        }
    ]
  },
];

// --- Sample Products ---
export const allProducts: Product[] = [
    {
        id: 'prod_1',
        name: 'Handwoven Kente Scarf',
        description: 'Vibrant and authentic Kente scarf, handwoven by artisans in Ghana. Made with high-quality silk and cotton threads.',
        price: 3500,
        image: 'https://placehold.co/600x400.png',
        'data-ai-hint': 'kente scarf',
        category: 'Fashion & Apparel',
        negotiable: true,
        sellerId: 'user_1',
        sellerName: 'Adjoa Creations',
        stock: 15,
        status: 'Active',
        rating: 4.8,
        reviewCount: 172,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
    {
        id: 'prod_2',
        name: 'Organic Yirgacheffe Coffee Beans (1kg)',
        description: 'Single-origin, medium-roast coffee beans from the Yirgacheffe region of Ethiopia. Features a bright, floral aroma with notes of citrus and berry.',
        price: 2500,
        image: 'https://placehold.co/600x400.png',
        'data-ai-hint': 'coffee beans',
        category: 'Food & Beverages',
        sellerId: 'user_2',
        sellerName: 'Yirgacheffe Gold',
        stock: 50,
        status: 'Active',
        rating: 4.9,
        reviewCount: 250,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    },
    {
        id: 'prod_3',
        name: 'Recycled Glass Beads Necklace',
        description: 'Eco-friendly and stylish necklace made from recycled glass beads by the Krobo people of Ghana. Each bead is unique.',
        price: 1800,
        image: 'https://placehold.co/600x400.png',
        'data-ai-hint': 'beaded necklace',
        category: 'Fashion & Apparel',
        sellerId: 'user_1',
        sellerName: 'Adjoa Creations',
        stock: 30,
        status: 'Active',
        rating: 4.7,
        reviewCount: 88,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    },
    {
        id: 'prod_4',
        name: 'Hand-carved Maasai Sculpture',
        description: 'Intricate wooden sculpture depicting a Maasai warrior, hand-carved from mahogany wood by Kenyan artisans.',
        price: 7500,
        image: 'https://placehold.co/600x400.png',
        'data-ai-hint': 'maasai sculpture',
        category: 'Home & Decor',
        sellerId: 'user_2', // Placeholder seller
        sellerName: 'Yirgacheffe Gold',
        stock: 5,
        status: 'Pending',
        rating: 5.0,
        reviewCount: 12,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    }
];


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
export const allPosts = [
    {
      title: '5 Tips for Starting Your Online Business in Africa',
      description: 'A beginner\'s guide to navigating the e-commerce landscape and finding success.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'business planning',
      category: 'Business Tips',
      author: 'Juma Mwangi',
      date: 'Aug 5, 2024',
      href: '/blog/post-1'
    },
    {
      title: 'The Rise of Digital Payments: M-Pesa, VirtualPay, and Beyond',
      description: 'How mobile money is transforming commerce and what it means for you.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'mobile payment',
      category: 'Finance',
      author: 'Amina Diallo',
      date: 'Aug 2, 2024',
      href: '/blog/post-2'
    },
    {
      title: 'Spotlight: The Artisans Behind Our Handwoven Baskets',
      description: 'Meet the talented weavers from Kigali who are preserving tradition and empowering their community.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'artisan weaving basket',
      category: 'Community Stories',
      author: 'Shop Za Africa',
      date: 'Jul 28, 2024',
      href: '/blog/post-3'
    },
    {
      title: 'How to Take Stunning Product Photos with Your Smartphone',
      description: 'You don\'t need expensive gear to make your products look amazing. Here\'s how.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'smartphone photography',
      category: 'Seller Tips',
      author: 'Folake Adebayo',
      date: 'Jul 25, 2024',
      href: '/blog/post-4'
    },
     {
      title: 'Navigating Cross-Border Logistics in East Africa',
      description: 'A deep dive into the challenges and opportunities of shipping across the region.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'logistics truck',
      category: 'Business',
      author: 'Juma Mwangi',
      date: 'Jul 22, 2024',
      href: '/blog/post-5'
    },
     {
      title: 'The Future of Work is Here: Embracing the Gig Economy',
      description: 'Why freelancing and short-term contracts are becoming a cornerstone of Africa\'s economy.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'remote work laptop',
      category: 'Careers',
      author: 'Amina Diallo',
      date: 'Jul 19, 2024',
      href: '/blog/post-6'
    }
  ];

// --- src/app/careers/page.tsx ---
export const jobOpenings = [
    {
        title: 'Senior Frontend Engineer',
        location: 'Nairobi, Kenya (Remote)',
        type: 'Full-time',
        department: 'Engineering',
    },
    {
        title: 'Head of Product',
        location: 'Lagos, Nigeria',
        type: 'Full-time',
        department: 'Product',
    },
    {
        title: 'Platform Operations Manager',
        location: 'Accra, Ghana',
        type: 'Full-time',
        department: 'Operations',
    },
    {
        title: 'Community Manager (Francophone Africa)',
        location: 'Dakar, Senegal',
        type: 'Contract',
        department: 'Marketing',
    }
];

// --- src/app/dashboard/admin/advertising/page.tsx ---
export const mockCampaigns = [
    { 
        id: 'ad_1', 
        productId: 'prod_1', 
        productName: 'Handwoven Kente Scarf',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_1',
        sellerName: 'Adjoa Creations',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Gold',
        status: 'Active',
        views: 12500,
        clicks: 450,
    },
    { 
        id: 'ad_2', 
        productId: 'prod_2', 
        productName: 'Organic Yirgacheffe Coffee Beans',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_2',
        sellerName: 'Yirgacheffe Gold',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Silver',
        status: 'Pending',
        views: 0,
        clicks: 0,
    },
    { 
        id: 'ad_3', 
        productId: 'prod_3', 
        productName: 'Recycled Glass Beads Necklace',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_3',
        sellerName: 'Krobo Beads Co.',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Bronze',
        status: 'Rejected',
        views: 0,
        clicks: 0,
    }
];

// --- src/app/dashboard/admin/alliances/page.tsx ---
export const mockAlliances: any[] = [];

// --- src/app/dashboard/admin/security/page.tsx ---
export const mockLogs: any[] = [];
export const mockBlockedIPs: any[] = [];

// --- src/app/dashboard/alliances/page.tsx ---
export const mockUserAlliances = [
  {
    id: 'alliance_1',
    name: 'Nairobi Art Collective',
    image: 'https://placehold.co/100x100.png',
    members: 12,
    role: 'Founder',
  },
  {
    id: 'alliance_2',
    name: 'East African Leather Artisans',
    image: 'https://placehold.co/100x100.png',
    members: 25,
    role: 'Contributor',
  },
];

export const mockDiscoverAlliances = [
    {
        id: 'alliance_3',
        name: 'Ghanaian Weavers Guild',
        image: 'https://placehold.co/100x100.png',
        members: 42,
        description: 'Preserving and promoting the art of Kente weaving.'
    },
    {
        id: 'alliance_4',
        name: 'Lagos Tech Innovators',
        image: 'https://placehold.co/100x100.png',
        members: 8,
        description: 'A network of software developers and designers available for freelance projects.'
    }
];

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
export const freelancers = [
    {
        name: 'Chioma Okoro',
        title: 'Full-Stack Developer',
        location: 'Lagos, Nigeria',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman portrait tech',
        rating: '4.9',
    },
    {
        name: 'Kwame Mensah',
        title: 'Product Photographer',
        location: 'Nairobi, Kenya',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'man portrait creative',
        rating: '5.0',
    },
    {
        name: 'Fatima Al-Sayed',
        title: 'Arabic-English Translator',
        location: 'Cairo, Egypt',
        image: 'https://placehold.co/100x100.png',
        'data-ai-hint': 'woman portrait professional',
        rating: '4.8',
    },
];

// --- src/app/dashboard/seller/page.tsx ---
export const mockNotificationsData: Notification[] = [
    {
        type: 'order',
        message: "You have a new order (#ORD-12345) for Handwoven Kente Scarf.",
        createdAt: new Date(new Date().getTime() - 1000 * 60 * 5).toISOString(),
        isRead: false,
        icon: ShoppingCart,
        iconColor: 'text-green-500'
    },
    {
        type: 'system',
        message: "Your payout of KES 5,000 has been processed successfully.",
        createdAt: new Date(new Date().getTime() - 1000 * 60 * 60 * 3).toISOString(),
        isRead: false,
        icon: CheckCircle,
        iconColor: 'text-primary'
    },
    {
        type: 'review',
        message: "A customer left a 5-star review on your Organic Coffee Beans.",
        createdAt: new Date(new Date().getTime() - 1000 * 60 * 60 * 24).toISOString(),
        isRead: true,
        icon: Users,
        iconColor: 'text-blue-500'
    },
    {
        type: 'warning',
        message: "Your subscription will expire in 3 days. Renew now to avoid service interruption.",
        createdAt: new Date(new Date().getTime() - 1000 * 60 * 60 * 48).toISOString(),
        isRead: true,
        icon: Clock,
        iconColor: 'text-orange-500'
    },
] as any; // Cast as any to add icon properties not in the base type

// --- /src/app/dashboard/spending/page.tsx ---
export const monthlySpending: any[] = [];
export const categorySpending: any[] = [];
