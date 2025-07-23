

'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product, User, PublicRequest, Post } from '@/lib/types';
import { Card, CardDescription, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { HeartPulse, MapPin, Search, Rss, Star, User as UserIcon, Tag, HelpCircle, Settings, Package, ThumbsUp, MessageCircle, Share2, PlusCircle, ArrowUp, Megaphone, Paperclip, Calendar, ChevronDown, Wallet, Annoyed, CheckCircle, Video, HandCoins, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useRequests } from '@/hooks/use-requests';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { categories } from '@/lib/categories.tsx';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Logo } from '@/components/shared/logo';
import { TimeAgo } from '@/components/shared/time-ago';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';


type FeedItem = (Product & { type: 'product' | 'announcement' }) | (PublicRequest & { type: 'request' }) | (Post & { type: 'post' });

export default function Home() {
  const { products } = useProducts();
  const { requests } = useRequests();
  const { user, updateUser, toggleFollow } = useAuth();
  const router = useRouter();
  
  const [allFeedItems, setAllFeedItems] = React.useState<FeedItem[]>([]);
  const [displayedFeed, setDisplayedFeed] = React.useState<FeedItem[]>([]);
  const [newPostsCount, setNewPostsCount] = React.useState(0);
  const [trendingItems, setTrendingItems] = React.useState<Product[]>([]);

  const [allUsers, setAllUsers] = React.useState<User[]>([]);
  const { toast } = useToast();

  const sortFeed = React.useCallback((feed: FeedItem[]) => {
      const followedCategories = user?.followedCategories || [];
      const userRole = user?.role;

      // Role-based filtering
      let filteredFeed = feed;
      if (userRole === 'buyer') {
          filteredFeed = feed.filter(item => item.type === 'product' || item.type === 'announcement' || item.type === 'post');
      }

      // Sorting logic
      filteredFeed.sort((a, b) => {
          // Keep announcements at the top
          if (a.type === 'announcement' && b.type !== 'announcement') return -1;
          if (a.type !== 'announcement' && b.type === 'announcement') return 1;

          // Role-based sorting for sellers/shylocks
          if (userRole === 'seller' || userRole === 'shylock') {
              const aIsRequest = a.type === 'request';
              const bIsRequest = b.type === 'request';
              if (aIsRequest && !bIsRequest) return -1;
              if (!aIsRequest && bIsRequest) return 1;
          }

          // Category preference sorting
          if (a.type === 'product' && b.type === 'product' && followedCategories.length > 0) {
              const aIsFollowed = followedCategories.includes(a.category);
              const bIsFollowed = b.category ? followedCategories.includes(b.category) : false;
              if (aIsFollowed && !bIsFollowed) return -1;
              if (!aIsFollowed && bIsFollowed) return 1;
          }
          
          // Default chronological sort
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      });

      return filteredFeed;
  }, [user]);


    const loadData = React.useCallback(() => {
        try {
            const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            setAllUsers(users);
            const frozenSellerIds = new Set(users.filter(u => u.status === 'frozen').map(u => u.id));
            
            const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
            const activeProducts = allProducts.filter(p => p.status === 'Active' && !frozenSellerIds.has(p.sellerId));
            
            const productFeedItems: FeedItem[] = activeProducts.map(p => ({ ...p, type: p.isAd ? 'announcement' : 'product', createdAt: p.createdAt || new Date().toISOString() }));
            const requestFeedItems: FeedItem[] = requests.map(r => ({ ...r, type: 'request', createdAt: r.createdAt || new Date().toISOString()}));

            const allPosts: FeedItem[] = users
                .flatMap(u => u.posts?.map(post => ({...post, type: 'post' as const})) || []);

            const combinedFeed = [...productFeedItems, ...requestFeedItems, ...allPosts];
            const sortedFeed = sortFeed(combinedFeed);

            setAllFeedItems(sortedFeed);
            
            if (displayedFeed.length === 0) {
                setDisplayedFeed(sortedFeed);
            }
            
            const sortedByReviews = [...activeProducts].sort((a,b) => (b.reviewCount || 0) - (a.reviewCount || 0));
            setTrendingItems(sortedByReviews.slice(0, 3));

        } catch (e) {
            console.error("Failed to load data for homepage feed", e);
        }
    }, [requests, sortFeed, displayedFeed.length]);


  React.useEffect(() => {
    loadData();

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'users' || event.key === 'products' || event.key === 'requests') {
        loadData();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadData]);
  
  // Effect for smart refreshing
  React.useEffect(() => {
    const interval = setInterval(() => {
      const displayedIds = new Set(displayedFeed.map(item => item.id));
      const newItems = allFeedItems.filter(item => !displayedIds.has(item.id));
      setNewPostsCount(newItems.length);
    }, 5000); // Check for new posts every 5 seconds

    return () => clearInterval(interval);
  }, [allFeedItems, displayedFeed]);

  const loadNewPosts = () => {
    setDisplayedFeed(allFeedItems);
    setNewPostsCount(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const suggestedSellers = allUsers.filter(u => u.role === 'seller' && u.status === 'active' && u.image).slice(0, 4);
  
  const handleFollowCategory = (categoryValue: string) => {
    if (!user) {
        toast({ title: "Please log in", description: "You need to be logged in to follow categories.", variant: "destructive" });
        return;
    }

    const currentFollowed = user.followedCategories || [];
    let newFollowed: string[];

    if (currentFollowed.includes(categoryValue)) {
        newFollowed = currentFollowed.filter(c => c !== categoryValue);
        toast({ title: "Unfollowed!", description: `You will no longer see posts from ${categoryValue} prioritized.` });
    } else {
        newFollowed = [...currentFollowed, categoryValue];
        toast({ title: "Followed!", description: `You'll now see more posts from ${categoryValue}.` });
    }
    
    updateUser({ followedCategories: newFollowed });
  };


  const LeftSidebar = () => {
    const [isCategoriesOpen, setIsCategoriesOpen] = React.useState(false);
    const visibleCategories = categories.slice(0, 5);
    const hiddenCategories = categories.slice(5);

    return (
        <aside className="w-full lg:w-1/4 xl:w-1/5 space-y-6">
            <Card>
                <Tabs defaultValue="categories">
                    <CardHeader className="p-2">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="categories">Categories</TabsTrigger>
                            <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
                        </TabsList>
                    </CardHeader>
                    <TabsContent value="categories" className="p-4 pt-2">
                        <ul className="space-y-1 text-sm">
                            {visibleCategories.map(category => {
                                const Icon = category.icon;
                                const isFollowed = user?.followedCategories?.includes(category.value);
                                return (
                                    <li key={category.value} className="flex items-center justify-between group">
                                        <Link href="#" className="flex items-center gap-3 py-1 flex-grow">
                                            <Icon className="h-4 w-4 text-muted-foreground" /> 
                                            <span className="group-hover:text-primary">{category.name}</span>
                                        </Link>
                                        <Button 
                                            size="sm" 
                                            variant={isFollowed ? 'secondary': 'ghost'} 
                                            className="h-7"
                                            onClick={() => handleFollowCategory(category.value)}
                                        >
                                            <PlusCircle className={cn("h-3 w-3 mr-1 transition-transform", isFollowed && "rotate-45")}/>
                                            {isFollowed ? 'Following' : 'Follow'}
                                        </Button>
                                    </li>
                                )
                            })}
                        </ul>
                        <Collapsible open={isCategoriesOpen} onOpenChange={setIsCategoriesOpen}>
                            <CollapsibleContent>
                                <ul className="space-y-1 text-sm mt-1">
                                    {hiddenCategories.map(category => {
                                        const Icon = category.icon;
                                        const isFollowed = user?.followedCategories?.includes(category.value);
                                        return (
                                            <li key={category.value} className="flex items-center justify-between group">
                                                <Link href="#" className="flex items-center gap-3 py-1 flex-grow">
                                                    <Icon className="h-4 w-4 text-muted-foreground" /> 
                                                    <span className="group-hover:text-primary">{category.name}</span>
                                                </Link>
                                                <Button 
                                                    size="sm" 
                                                    variant={isFollowed ? 'secondary': 'ghost'} 
                                                    className="h-7"
                                                    onClick={() => handleFollowCategory(category.value)}
                                                >
                                                    <PlusCircle className={cn("h-3 w-3 mr-1 transition-transform", isFollowed && "rotate-45")}/>
                                                    {isFollowed ? 'Following' : 'Follow'}
                                                </Button>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </CollapsibleContent>
                            <CollapsibleTrigger asChild>
                                <Button variant="ghost" className="w-full justify-center mt-2">
                                    {isCategoriesOpen ? 'Show Less' : 'Show More'}
                                    <ChevronDown className={cn("h-4 w-4 ml-2 transition-transform", isCategoriesOpen && "rotate-180")} />
                                </Button>
                            </CollapsibleTrigger>
                        </Collapsible>
                    </TabsContent>
                    <TabsContent value="shortcuts" className="p-4 pt-2">
                         <ul className="space-y-2 text-sm">
                            <li><Link href="/dashboard/wishlist" className="flex items-center gap-2 hover:text-primary"><HeartPulse /> My Wishlist</Link></li>
                            <li><Link href="/requests" className="flex items-center gap-2 hover:text-primary"><Rss /> Public Feed</Link></li>
                            <li><Link href="/loans" className="flex items-center gap-2 hover:text-primary"><HandCoins /> Loan Marketplace</Link></li>
                            <li><Link href="/dashboard/settings" className="flex items-center gap-2 hover:text-primary"><Settings /> Settings</Link></li>
                            <li><Link href="/help" className="flex items-center gap-2 hover:text-primary"><HelpCircle /> Help & Support</Link></li>
                        </ul>
                    </TabsContent>
                </Tabs>
            </Card>
        </aside>
    );
};

  const CommentSection = ({ comments, onCommentSubmit, user, isClosed = false }: { comments: {text: string, userName: string, userImage?: string}[], onCommentSubmit: (comment: string) => void, user: User | null, isClosed?: boolean }) => {
    const [newComment, setNewComment] = React.useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            onCommentSubmit(newComment);
            setNewComment('');
        }
    };

    return (
        <div className="p-4 pt-2">
            <Separator className="mb-4" />
             <div className="space-y-4">
                {comments.map((comment, index) => (
                    <div key={index} className="flex items-start gap-2.5">
                        <Avatar className="w-8 h-8">
                            <AvatarImage src={comment.userImage} />
                            <AvatarFallback>{comment.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="bg-muted p-3 rounded-lg">
                                <p className="text-sm font-semibold">{comment.userName}</p>
                                <p className="text-sm text-muted-foreground">{comment.text}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             {isClosed ? (
                <div className="text-center text-sm text-muted-foreground pt-4">Comments are closed on this post.</div>
             ) : (
                <form onSubmit={handleSubmit} className="flex items-start gap-2.5 mt-4">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src={user?.image} />
                        <AvatarFallback><UserIcon className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                        <Textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder={user ? "Write a comment..." : "Log in to comment"}
                            className="min-h-[40px]"
                            disabled={!user}
                        />
                        <Button type="submit" size="sm" className="mt-2" disabled={!user}>Post</Button>
                    </div>
                </form>
             )}
        </div>
    );
};

  const GenericPost = ({ item }: { item: Post }) => {
    const [isLiked, setIsLiked] = React.useState(false);
    const [likeCount, setLikeCount] = React.useState(item.likes);
    const [showComments, setShowComments] = React.useState(false);
    const [comments, setComments] = React.useState(item.comments || []);

    const handleLike = () => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to like a post.", variant: "destructive" });
            return;
        }
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    const handleCommentSubmit = (commentText: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to comment.", variant: "destructive" });
            return;
        }
        const newComment = {
            userId: user.id,
            userName: user.name,
            userImage: user.image,
            text: commentText,
            createdAt: new Date().toISOString(),
        };
        setComments(prev => [...prev, newComment]);
    };

    const handleShare = () => {
        toast({ title: "Shared!", description: "This post has been shared." });
    };

    return (
        <Card className="w-full overflow-hidden flex flex-col transition-all group">
            <CardHeader className="p-4">
                 <div className="flex items-center gap-3">
                    <Link href={`/seller/${item.authorId}`} className="group/seller flex items-center gap-3 w-fit">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={item.authorImage} />
                            <AvatarFallback><UserIcon /></AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-sm font-semibold text-foreground group-hover/seller:text-primary transition-colors cursor-pointer">
                                {item.authorName}
                            </p>
                            <div className="flex items-center gap-1">
                                <p className="text-xs text-muted-foreground"><TimeAgo date={item.createdAt} /></p>
                            </div>
                        </div>
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <p className="text-foreground/90 whitespace-pre-wrap">{item.text}</p>
            </CardContent>
            {item.imageUrl && (
                <div className="aspect-video bg-muted relative">
                    <Image src={item.imageUrl} alt="Post image" fill className="object-cover" />
                </div>
            )}
            {item.videoUrl && (
                 <div className="aspect-video bg-muted relative">
                     <Link href={item.videoUrl} className="block w-full h-full" target="_blank">
                        <Image src={'https://placehold.co/1200x630.png'} alt="Video post" fill className="object-cover" data-ai-hint="video announcement"/>
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Video className="h-16 w-16 text-white/80" />
                        </div>
                    </Link>
                </div>
            )}
            <CardFooter className="p-2 flex flex-col items-start">
                 {(isLiked || (comments && comments.length > 0)) && (
                    <div className="px-2 pb-1 w-full flex justify-between items-center text-xs text-muted-foreground">
                        <span>{likeCount > 0 ? `${likeCount} ${likeCount === 1 ? 'like' : 'likes'}` : ''}</span>
                        <span>{comments && comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` : ''}</span>
                    </div>
                )}
                <Separator className="my-1" />
                <div className="w-full grid grid-cols-3">
                    <Button variant="ghost" className={cn("text-muted-foreground", isLiked && "text-primary")} onClick={handleLike}>
                        <ThumbsUp className={cn("mr-2", isLiked && "fill-primary")} /> Like
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={() => setShowComments(!showComments)}>
                        <MessageCircle className="mr-2" /> Comment
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={handleShare}>
                        <Share2 className="mr-2" /> Share
                    </Button>
                </div>
                {showComments && <CommentSection comments={comments} onCommentSubmit={handleCommentSubmit} user={user} />}
            </CardFooter>
        </Card>
    );
};

  const ProductPost = ({ item, isAnnouncement = false }: { item: Product, isAnnouncement?: boolean }) => {
    const [isLiked, setIsLiked] = React.useState(false);
    const [likeCount, setLikeCount] = React.useState(isAnnouncement ? 1000000 : Math.floor(Math.random() * 50));
    const [showComments, setShowComments] = React.useState(false);
    const [comments, setComments] = React.useState<{text: string, userName: string, userImage?: string}[]>([]);
    
    const handleLike = () => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to like a post.", variant: "destructive" });
            return;
        }
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    const handleCommentSubmit = (comment: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to comment.", variant: "destructive" });
            return;
        }
        const newComment = {
            text: comment,
            userName: user?.name || 'Guest',
            userImage: user?.image
        };
        setComments(prev => [...prev, newComment]);
    };

    const handleShare = () => {
        toast({ title: "Shared!", description: "This post has been shared." });
    };

    return (
        <Card className="w-full overflow-hidden flex flex-col transition-all group">
            <CardHeader className="p-4">
                 <div className="flex items-center gap-3">
                    <Link href={`/seller/${item.sellerId}`} className="group/seller flex items-center gap-3 w-fit">
                        {isAnnouncement ? (
                             <div className="flex items-center gap-3">
                                <Logo />
                                <CheckCircle className="h-5 w-5 text-primary" />
                            </div>
                        ) : (
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={item.sellerImage} />
                                <AvatarFallback><UserIcon className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                        )}
                        <div>
                             <div className="flex items-center gap-2">
                                <p className="text-sm font-semibold text-foreground group-hover/seller:text-primary transition-colors cursor-pointer">
                                    {item.sellerName}
                                </p>
                            </div>
                            <div className="flex items-center gap-1">
                                <p className="text-xs text-muted-foreground"><TimeAgo date={item.createdAt || 0} /></p>
                                <span>•</span>
                                <Badge variant={isAnnouncement ? 'default' : 'secondary'} className="text-xs">{isAnnouncement ? 'Announcement' : 'Product Listing'}</Badge>
                            </div>
                        </div>
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
            <p className="font-semibold text-lg mb-2">{item.name}</p>
            <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
            </CardContent>
            <div className="aspect-video bg-muted relative">
                 <Link href={isAnnouncement && item.videoUrl ? item.videoUrl : `/products/${item.id}`} className="block w-full h-full" target={isAnnouncement && item.videoUrl ? '_blank' : '_self'}>
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        data-ai-hint={item['data-ai-hint']}
                    />
                     {item.videoUrl && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <Video className="h-16 w-16 text-white/80" />
                        </div>
                    )}
                </Link>
            </div>
            <CardFooter className="p-2 flex flex-col items-start">
                 {isAnnouncement && item.videoUrl ? (
                    <div className="p-2 w-full">
                        <Button asChild className="w-full">
                            <Link href={item.videoUrl} target="_blank">
                                <Video className="mr-2 h-4 w-4" />
                                Watch Video
                            </Link>
                        </Button>
                    </div>
                ) : !isAnnouncement && (
                    <div className="p-2 w-full flex justify-between items-center">
                        <p className="text-lg font-bold font-headline text-foreground">
                            KES {item.price.toLocaleString()}
                        </p>
                        <Button asChild>
                            <Link href={`/products/${item.id}`}>View Item</Link>
                        </Button>
                    </div>
                )}
                 {(isLiked || comments.length > 0) && (
                    <div className="px-2 pb-1 w-full flex justify-between items-center text-xs text-muted-foreground">
                        <span>{likeCount > 0 ? `${likeCount > 999999 ? '1M' : likeCount} ${likeCount === 1 ? 'like' : 'likes'}` : ''}</span>
                        <span>{comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` : ''}</span>
                    </div>
                )}
                <Separator className="my-1" />
                <div className="w-full grid grid-cols-3">
                    <Button variant="ghost" className={cn("text-muted-foreground", isLiked && "text-primary")} onClick={handleLike}>
                        <ThumbsUp className={cn("mr-2", isLiked && "fill-primary")} /> Like
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={() => setShowComments(!showComments)}>
                        <MessageCircle className="mr-2" /> Comment
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={handleShare}>
                        <Share2 className="mr-2" /> Share
                    </Button>
                </div>
                {showComments && <CommentSection comments={comments} onCommentSubmit={handleCommentSubmit} user={user} isClosed={isAnnouncement} />}
            </CardFooter>
        </Card>
    );
  };

  const RequestPost = ({ item }: { item: PublicRequest }) => {
    const [isLiked, setIsLiked] = React.useState(false);
    const [likeCount, setLikeCount] = React.useState(0);
    const [showComments, setShowComments] = React.useState(false);
    const [comments, setComments] = React.useState<{text: string, userName: string, userImage?: string}[]>([]);
    
    React.useEffect(() => {
        setLikeCount(Math.floor(Math.random() * 10));
    }, []);

    const handleLike = () => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to like a post.", variant: "destructive" });
            return;
        }
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    };

    const handleCommentSubmit = (comment: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to comment.", variant: "destructive" });
            return;
        }
        const newComment = {
            text: comment,
            userName: user?.name || 'Guest',
            userImage: user?.image
        };
        setComments(prev => [...prev, newComment]);
    };

    const handleShare = () => {
        toast({ title: "Shared!", description: "This request has been shared." });
    };

    return (
        <Card>
            <CardHeader className="p-4">
                 <Link href={`/seller/${item.requester.id}`} className="group/seller flex items-center gap-3 w-fit">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={item.requester.image} />
                        <AvatarFallback><UserIcon /></AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold text-sm group-hover/seller:text-primary">{item.requester.name}</p>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <span><TimeAgo date={item.createdAt} /></span>
                            <span>•</span>
                            <Badge variant="outline" className="text-xs">Request</Badge>
                        </div>
                    </div>
                </Link>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <h3 className="text-lg font-bold font-headline mb-2">{item.title}</h3>
                <p className="text-foreground/90 whitespace-pre-wrap line-clamp-4">{item.description}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground mt-4">
                    <div className="flex items-center gap-1.5"><Tag className="h-4 w-4" /><span>{item.category}</span></div>
                    <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /><span>{item.location}</span></div>
                    {item.budget && <div className="flex items-center gap-1.5"><Wallet className="h-4 w-4" /><span>Budget: KES {item.budget.toLocaleString()}</span></div>}
                </div>
            </CardContent>
            <CardFooter className="p-2 flex flex-col items-start">
                 {(isLiked || comments.length > 0) && (
                    <div className="px-2 pb-1 w-full flex justify-between items-center text-xs text-muted-foreground">
                        <span>{likeCount > 0 ? `${likeCount} ${likeCount === 1 ? 'like' : 'likes'}` : ''}</span>
                        <span>{comments.length > 0 ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` : ''}</span>
                    </div>
                )}
                <Separator className="my-1" />
                <div className="w-full grid grid-cols-3">
                    <Button variant="ghost" className={cn("text-muted-foreground", isLiked && "text-primary")} onClick={handleLike}>
                        <ThumbsUp className={cn("mr-2", isLiked && "fill-primary")} /> Like
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={() => setShowComments(!showComments)}>
                        <MessageCircle className="mr-2" /> Respond
                    </Button>
                    <Button variant="ghost" className="text-muted-foreground" onClick={handleShare}>
                        <Share2 className="mr-2" /> Share
                    </Button>
                </div>
                 {showComments && <CommentSection comments={comments} onCommentSubmit={handleCommentSubmit} user={user} />}
            </CardFooter>
        </Card>
    );
  };

  const MainFeed = () => {
    const [postContent, setPostContent] = React.useState('');
    const [postImage, setPostImage] = React.useState<string | null>(null);
    const [postVideoUrl, setPostVideoUrl] = React.useState('');
    const imageInputRef = React.useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPostImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleCreatePost = () => {
        if (!user) {
            toast({title: "Login Required", variant: "destructive"});
            return;
        }
        if (!postContent && !postImage && !postVideoUrl) {
            toast({title: "Post cannot be empty", variant: "destructive"});
            return;
        }

        const newPost: Post = {
            id: `post_${Date.now()}`,
            authorId: user.id,
            authorName: user.businessName || user.name,
            authorImage: user.image,
            text: postContent,
            imageUrl: postImage || undefined,
            videoUrl: postVideoUrl || undefined,
            createdAt: new Date().toISOString(),
            likes: 0,
            comments: [],
        };
        
        updateUser({ posts: [...(user.posts || []), newPost] });
        
        toast({ title: "Post Published!", description: "Your post is now live on the feed." });
        setPostContent('');
        setPostImage(null);
        setPostVideoUrl('');
    };

    return (
        <main className="w-full lg:w-1/2 xl:w-3/5 space-y-6">
            <Card>
                <CardContent className="p-4 space-y-4">
                    <div className="flex items-start gap-4">
                        <Avatar>
                            <AvatarImage src={user?.image} />
                            <AvatarFallback><UserIcon /></AvatarFallback>
                        </Avatar>
                        <Textarea 
                            placeholder={`What's on your mind, ${user?.name || 'guest'}?`}
                            className="flex-1 bg-muted border-none focus-visible:ring-0 focus-visible:ring-offset-0"
                            rows={2}
                            value={postContent}
                            onChange={(e) => setPostContent(e.target.value)}
                        />
                    </div>
                    {postImage && (
                        <div className="relative w-full max-w-sm aspect-video">
                            <Image src={postImage} alt="Post preview" layout="fill" className="rounded-md object-cover" />
                        </div>
                    )}
                    {postVideoUrl && (
                        <div className="text-xs text-muted-foreground p-2 bg-muted rounded-md">Video URL: {postVideoUrl}</div>
                    )}
                    <div className="flex justify-between items-center pt-4 border-t">
                        <div className="flex gap-1">
                            <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
                            <Button variant="ghost" size="icon" onClick={() => imageInputRef.current?.click()}><ImageIcon className="text-green-500" /></Button>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon"><Video className="text-blue-500" /></Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Embed Video</DialogTitle>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <Label htmlFor="video-url">Video URL</Label>
                                        <Input id="video-url" placeholder="e.g. https://youtube.com/watch?v=..." value={postVideoUrl} onChange={e => setPostVideoUrl(e.target.value)} />
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={() => setPostVideoUrl(postVideoUrl)}>Add Video</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/requests/post')}><Megaphone className="text-orange-500"/></Button>
                        </div>
                        <Button onClick={handleCreatePost}>Post</Button>
                    </div>
                </CardContent>
            </Card>

            {newPostsCount > 0 && (
                <div className="text-center">
                    <Button variant="outline" onClick={loadNewPosts} className="shadow-md animate-in fade-in-50">
                        <ArrowUp className="mr-2 h-4 w-4" />
                        Show {newPostsCount} new post{newPostsCount > 1 ? 's' : ''}
                    </Button>
                </div>
            )}

            <div className="space-y-6">
                {displayedFeed.map((item) => {
                    switch(item.type) {
                        case 'product':
                            return <ProductPost key={item.id} item={item} />;
                        case 'announcement':
                            return <ProductPost key={item.id} item={item} isAnnouncement={true} />;
                        case 'request':
                            return <RequestPost key={item.id} item={item as PublicRequest} />;
                        case 'post':
                            return <GenericPost key={item.id} item={item as Post} />;
                        default:
                            return null;
                    }
                })}
            </div>
        </main>
    )
  };

  const RightSidebar = () => {
    const [userSearchTerm, setUserSearchTerm] = React.useState('');
    const [userSearchResults, setUserSearchResults] = React.useState<User[]>([]);

    const handleUserSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const term = e.target.value;
        setUserSearchTerm(term);
        if (term.trim() === '') {
            setUserSearchResults([]);
            return;
        }
        const results = allUsers.filter(u => 
            u.name.toLowerCase().includes(term.toLowerCase())
        );
        setUserSearchResults(results);
    };

    return (
        <aside className="hidden xl:block w-1/4 xl:w-1/5 space-y-6">
            <Card>
                <CardHeader><CardTitle className="text-lg font-headline">Find Users</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            placeholder="Search for users..." 
                            className="pl-10 h-9"
                            value={userSearchTerm}
                            onChange={handleUserSearch}
                        />
                    </div>
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                        {userSearchTerm && userSearchResults.map(user => (
                            <div key={user.id} className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={user.image} />
                                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <Link href={`/seller/${user.id}`} className="font-semibold text-sm hover:underline">{user.name}</Link>
                                    <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                                </div>
                            </div>
                        ))}
                        {userSearchTerm && userSearchResults.length === 0 && (
                            <p className="text-center text-xs text-muted-foreground py-4">No users found.</p>
                        )}
                    </div>
                </CardContent>
            </Card>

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
                <CardHeader><CardTitle className="text-lg font-headline">Popular This Week</CardTitle></CardHeader>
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
            <Card>
                <CardHeader><CardTitle className="text-lg font-headline">Near You</CardTitle></CardHeader>
                <CardContent className="text-center text-sm text-muted-foreground py-8">
                    <MapPin className="mx-auto h-8 w-8 mb-2" />
                    <p>Location-based suggestions are coming soon!</p>
                </CardContent>
            </Card>
        </aside>
    );
};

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
