
'use client';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product, User, PublicRequest } from '@/lib/types';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Briefcase, Gem, Truck, CreditCard, Shirt, Laptop, Carrot, Paintbrush, Home as HomeIcon, Hammer, HeartPulse, MapPin, Search, PenTool, Building, Send, Wallet, ShoppingCart as ShoppingCartIcon, Repeat, Download, FileText, Globe, LayoutGrid, ShieldCheck, Newspaper, Megaphone, Calendar, Paperclip, Rss, Star, User as UserIcon, Tag, HelpCircle, Settings, Package } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { BlogPostCard } from '@/components/blog-post-card';
import { differenceInDays, parseISO, formatDistanceToNow } from 'date-fns';
import { useRequests } from '@/hooks/use-requests';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function Home() {
  const { products } = useProducts();
  const { requests } = useRequests();
  const { user } = useAuth();
  const router = useRouter();
  const [activeProducts, setActiveProducts] = React.useState<Product[]>([]);
  const [allUsers, setAllUsers] = React.useState<User[]>([]);

  React.useEffect(() => {
    try {
        const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        setAllUsers(users);
        const frozenSellerIds = new Set(users.filter(u => u.status === 'frozen').map(u => u.id));
        const allActiveProducts = products.filter(p => p.status === 'Active' && !frozenSellerIds.has(p.sellerId));
        setActiveProducts(allActiveProducts);
    } catch (e) {
        setActiveProducts(products.filter(p => p.status === 'Active'));
    }
  }, [products]);

  const newArrivals = [...activeProducts]
    .sort((a, b) => (a.createdAt && b.createdAt ? parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime() : 0))
    .slice(0, 8);
    
  const suggestedSellers = allUsers.filter(u => u.role === 'seller' && u.status === 'active' && u.image).slice(0, 4);
  const trendingItems = [...activeProducts].sort((a,b) => (b.reviewCount || 0) - (a.reviewCount || 0)).slice(0, 3);

  const LeftSidebar = () => (
    <aside className="w-full lg:w-1/4 xl:w-1/5 space-y-6">
        <Card>
            <CardHeader><CardTitle className="text-lg font-headline">Categories</CardTitle></CardHeader>
            <CardContent>
                <ul className="space-y-2 text-sm">
                    <li><Link href="#" className="flex items-center gap-2 hover:text-primary"><Shirt /> Fashion & Apparel</Link></li>
                    <li><Link href="#" className="flex items-center gap-2 hover:text-primary"><Laptop /> Electronics</Link></li>
                    <li><Link href="#" className="flex items-center gap-2 hover:text-primary"><HomeIcon /> Home & Decor</Link></li>
                    <li><Link href="#" className="flex items-center gap-2 hover:text-primary"><Hammer /> Services</Link></li>
                    <li><Link href="#" className="flex items-center gap-2 hover:text-primary"><Building /> Property</Link></li>
                </ul>
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle className="text-lg font-headline">My Shortcuts</CardTitle></CardHeader>
            <CardContent>
                 <ul className="space-y-2 text-sm">
                    <li><Link href="/dashboard/wishlist" className="flex items-center gap-2 hover:text-primary"><HeartPulse /> My Wishlist</Link></li>
                    <li><Link href="/requests" className="flex items-center gap-2 hover:text-primary"><Rss /> Public Feed</Link></li>
                    <li><Link href="/dashboard/settings" className="flex items-center gap-2 hover:text-primary"><Settings /> Settings</Link></li>
                    <li><Link href="/help" className="flex items-center gap-2 hover:text-primary"><HelpCircle /> Help & Support</Link></li>
                </ul>
            </CardContent>
        </Card>
    </aside>
  );

  const MainFeed = () => (
    <main className="w-full lg:w-1/2 xl:w-3/5 space-y-6">
        <Card>
            <CardContent className="p-4">
                <div className="flex items-center gap-4">
                    <Avatar>
                        <AvatarImage src={user?.image} />
                        <AvatarFallback><UserIcon /></AvatarFallback>
                    </Avatar>
                    <Button variant="outline" className="w-full justify-start text-muted-foreground rounded-full" onClick={() => router.push('/dashboard/requests/post')}>
                        What are you looking for, {user?.name || 'guest'}?
                    </Button>
                </div>
                 <div className="flex justify-around mt-4 pt-4 border-t">
                    <Button variant="ghost" className="w-full" onClick={() => router.push('/dashboard/requests/post')}><Megaphone className="mr-2"/>Post a Request</Button>
                    <Button variant="ghost" className="w-full" onClick={() => router.push('/sell')}><Package className="mr-2"/>List an Item</Button>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-xl">New Listings</CardTitle>
                <CardDescription>Check out the latest products from sellers across Africa.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {newArrivals.map(product => <ProductCard key={product.id} product={product} />)}
                </div>
            </CardContent>
        </Card>
        
         <Card>
            <CardHeader>
                <CardTitle className="font-headline text-xl">Recent Public Requests</CardTitle>
                <CardDescription>Can you help? Respond to these requests from the community.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {requests.slice(0,3).map(request => (
                     <Card key={request.id} className="p-4">
                        <div className="flex items-start gap-3">
                           <Avatar className="h-9 w-9">
                              <AvatarImage src={request.requester.image} />
                              <AvatarFallback><UserIcon /></AvatarFallback>
                           </Avatar>
                           <div className="flex-1">
                              <p className="font-semibold text-sm">{request.requester.name}</p>
                              <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}</p>
                              <p className="font-bold mt-2">{request.title}</p>
                              <p className="text-sm text-muted-foreground line-clamp-2">{request.description}</p>
                              <div className="flex items-center gap-2 mt-2">
                                <Tag className="h-3 w-3" />
                                <Badge variant="secondary">{request.category}</Badge>
                                <MapPin className="h-3 w-3" />
                                <Badge variant="outline">{request.location}</Badge>
                              </div>
                           </div>
                        </div>
                     </Card>
                ))}
                <Button variant="outline" className="w-full" asChild>
                    <Link href="/requests">View All Requests</Link>
                </Button>
            </CardContent>
        </Card>
    </main>
  );

  const RightSidebar = () => (
    <aside className="hidden xl:block w-1/4 xl:w-1/5 space-y-6">
        <Card>
            <CardHeader><CardTitle className="text-lg font-headline">Suggested Sellers</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                 {suggestedSellers.map(seller => (
                    <div key={seller.id} className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={seller.image} />
                            <AvatarFallback>{seller.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <Link href={`/seller/${seller.id}`} className="font-semibold text-sm hover:underline">{seller.name}</Link>
                            <p className="text-xs text-muted-foreground">{seller.sellerCategory || 'Seller'}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle className="text-lg font-headline">Trending Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
                {trendingItems.map(item => (
                    <Link href={`/products/${item.id}`} key={item.id} className="flex items-center gap-3 group">
                        <Image src={item.image} alt={item.name} width={48} height={48} className="w-12 h-12 rounded-md object-cover" />
                        <div>
                             <p className="font-semibold text-sm line-clamp-1 group-hover:text-primary">{item.name}</p>
                             <p className="text-xs text-muted-foreground">KES {item.price.toLocaleString()}</p>
                        </div>
                    </Link>
                ))}
            </CardContent>
        </Card>
    </aside>
  );

  return (
    <div className="bg-muted/40">
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                <LeftSidebar />
                <MainFeed />
                <RightSidebar />
            </div>
        </div>
    </div>
  );
}
