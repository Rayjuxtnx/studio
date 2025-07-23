

'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProducts } from '@/hooks/use-products';
import { ProductCard } from '@/components/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Product, User, Post } from '@/lib/types';
import { User as UserIcon, Store, MessageSquare, CheckCircle, Building, ShieldX, Users, MapPin, Clock, HandCoins, Briefcase } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GenericPost } from '@/components/shared/generic-post';
import Link from 'next/link';
import Image from 'next/image';

export default function SellerProfilePage({ params }: { params: { sellerId: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const { user: currentUser, toggleFollow } = useAuth();
  const { sellerId } = useParams() as { sellerId: string };
  const { products } = useProducts();
  const [seller, setSeller] = React.useState<User | null>(null);
  const [sellerProducts, setSellerProducts] = React.useState<Product[]>([]);
  const [sellerPosts, setSellerPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const loadData = React.useCallback(() => {
     if (sellerId) {
      try {
        const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        const foundSeller = users.find(u => u.id === sellerId);
        setSeller(foundSeller || null);

        if (foundSeller) {
            setSellerPosts(foundSeller.posts || []);
            if (foundSeller.status === 'frozen') {
                setSellerProducts([]);
            } else {
                const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
                const filteredProducts = allProducts.filter(p => p.sellerId === sellerId && p.status === 'Active');
                setSellerProducts(filteredProducts);
            }
        }

      } catch (e) {
        console.error("Failed to parse data from localStorage", e);
        setSeller(null);
      } finally {
        setIsLoading(false);
      }
    }
  }, [sellerId]);

  React.useEffect(() => {
    loadData();

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'users' || event.key === 'products') {
        loadData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadData]);


  const handleMessageSeller = () => {
    if (!currentUser) {
        toast({ title: "Login Required", description: "You must be logged in to message a seller.", variant: "destructive" });
        return;
    }
    router.push('/dashboard/messages');
  };

  const handleFollow = () => {
    if (!currentUser) {
        toast({ title: "Login Required", description: "You must be logged in to follow a seller.", variant: "destructive" });
        return;
    }
    toggleFollow(sellerId);
  }

  const isFollowing = currentUser?.following?.includes(sellerId) ?? false;
  const isOwnProfile = currentUser?.id === sellerId;

  if (isLoading) {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="flex flex-col items-center gap-4 mb-12">
                <Skeleton className="h-32 w-32 rounded-full" />
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-6 w-64" />
                <Skeleton className="h-10 w-32" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[...Array(4)].map((_, i) => (
                     <Card key={i}>
                        <CardHeader className="p-0">
                            <Skeleton className="aspect-square w-full" />
                        </CardHeader>
                        <CardContent className="p-4">
                            <Skeleton className="h-6 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-1/2" />
                        </CardContent>
                        <CardFooter className="p-4 pt-0 flex justify-between items-center">
                            <Skeleton className="h-8 w-24" />
                            <Skeleton className="h-10 w-10" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
  }

  if (!seller) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Store className="mx-auto h-24 w-24 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-headline font-bold">User Not Found</h1>
        <p className="mt-2 text-muted-foreground">The user profile you are looking for does not exist.</p>
      </div>
    );
  }

  const isFullyVerified = seller.kyc?.status === 'verified' && seller.kyc?.businessStatus === 'verified';
  const hasBusinessInfo = seller.businessName;
  const isFrozen = seller.status === 'frozen';
  const isLender = seller.role === 'shylock';


  return (
    <div className="container mx-auto px-4 py-12">
      <header className="flex flex-col items-center text-center gap-4 mb-12">
        <Avatar className="h-32 w-32 border-4 border-primary/20 shadow-lg">
          <AvatarImage src={seller.image || undefined} alt={seller.name} />
          <AvatarFallback>
            <UserIcon className="h-16 w-16" />
          </AvatarFallback>
        </Avatar>
        <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold font-headline">{seller.businessName || seller.name}</h1>
            {isFrozen ? (
                <Badge variant="destructive" className="text-sm py-1 px-3 gap-2">
                    <ShieldX className="h-4 w-4" />
                    Suspended
                </Badge>
            ) : isFullyVerified ? (
                <Badge className="bg-green-100 text-green-800 text-sm py-1 px-3 gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Verified
                </Badge>
            ) : seller.kyc?.status === 'verified' ? (
                 <Badge className="bg-green-100 text-green-800 text-sm py-1 px-3 gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Identity Verified
                </Badge>
            ) : seller.kyc?.status === 'pending' ? (
                <Badge variant="secondary" className="text-sm py-1 px-3 gap-2">
                    <Clock className="h-4 w-4" />
                    Pending Verification
                </Badge>
            ) : null }
        </div>
        {hasBusinessInfo && !isFrozen && (
            <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4" />
                    <span>{seller.name}</span>
                </div>
                 {seller.location && (
                    <>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span>{seller.location}</span>
                    </div>
                    </>
                )}
            </div>
        )}
        <p className="text-muted-foreground max-w-xl">
            {isFrozen 
                ? "This user's account is currently suspended." 
                : seller.bio || "Explore all offerings from this user."
            }
        </p>
         {!isOwnProfile && (
            <div className="flex items-center gap-2">
                <Button onClick={handleFollow} variant={isFollowing ? 'secondary' : 'default'} disabled={isFrozen}>
                    <Users className="mr-2 h-4 w-4" />
                    {isFollowing ? 'Following' : 'Follow'}
                </Button>
                {isLender ? (
                    <Button asChild disabled={isFrozen}>
                        <Link href={`/loans/${seller.id}`}>
                           <HandCoins className="mr-2 h-4 w-4" />
                           Request Loan
                        </Link>
                    </Button>
                ) : (
                    <Button onClick={handleMessageSeller} disabled={isFrozen}>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Message Seller
                    </Button>
                )}
            </div>
        )}
      </header>

      <main>
        <Tabs defaultValue="products">
            <TabsList className="mb-8">
                <TabsTrigger value="products">Products & Services ({isFrozen ? 0 : sellerProducts.length})</TabsTrigger>
                <TabsTrigger value="catalog">Catalog ({seller.businessCatalog?.length || 0})</TabsTrigger>
                <TabsTrigger value="posts">Posts ({isFrozen ? 0 : sellerPosts.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="products">
                {sellerProducts.length > 0 && !isFrozen ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {sellerProducts.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Store className="mx-auto h-16 w-16 text-muted-foreground" />
                        <h3 className="mt-4 text-xl font-semibold">No Active Products</h3>
                        <p className="mt-1 text-muted-foreground">
                            {isFrozen 
                                ? "This user's products are not available at this time."
                                : `${seller.businessName || seller.name} hasn't listed any active products yet.`
                            }
                        </p>
                    </div>
                )}
            </TabsContent>
            <TabsContent value="catalog">
                {seller.businessCatalog && seller.businessCatalog.length > 0 && !isFrozen ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {seller.businessCatalog.map((imageSrc, index) => (
                             <Card key={index} className="overflow-hidden">
                                <div className="aspect-square relative">
                                    <Image src={imageSrc} alt={`Catalog image ${index + 1}`} fill className="object-cover" />
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                     <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Briefcase className="mx-auto h-16 w-16 text-muted-foreground" />
                        <h3 className="mt-4 text-xl font-semibold">No Catalog Images</h3>
                        <p className="mt-1 text-muted-foreground">This user has not uploaded a business catalog yet.</p>
                    </div>
                )}
            </TabsContent>
             <TabsContent value="posts">
                {sellerPosts.length > 0 && !isFrozen ? (
                    <div className="max-w-2xl mx-auto space-y-6">
                        {sellerPosts.map((post) => (
                           <GenericPost key={post.id} item={post} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg">
                        <Store className="mx-auto h-16 w-16 text-muted-foreground" />
                        <h3 className="mt-4 text-xl font-semibold">No Posts Yet</h3>
                        <p className="mt-1 text-muted-foreground">
                           This user hasn't posted anything yet.
                        </p>
                    </div>
                )}
            </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
