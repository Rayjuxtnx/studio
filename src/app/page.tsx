

'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product, User, PublicRequest, Post, PostComment, PostLike } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, MapPin, Search, Rss, Star, User as UserIcon, Tag, HelpCircle, Settings, Package, ThumbsUp, MessageCircle, Share2, PlusCircle, ArrowUp, Megaphone, Paperclip, Calendar, ChevronDown, Wallet, Annoyed, CheckCircle, Video, HandCoins, Image as ImageIcon, Facebook, Twitter, Link as LinkIcon, Briefcase, Building2 } from 'lucide-react';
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
import { categories, CategoryInfo, categoryGroups } from '@/lib/categories.tsx';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Logo } from '@/components/shared/logo';
import { TimeAgo } from '@/components/shared/time-ago';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { GenericPost } from '@/components/shared/generic-post';
import { Skeleton } from '@/components/ui/skeleton';

type FeedItem = (Product & { type: 'product' | 'announcement' }) | (PublicRequest & { type: 'request' }) | (Post & { type: 'post' });

export default function Home() {
  const { products } = useProducts();
  const { requests } = useRequests();
  const { user, updateUser, toggleFollow } = useAuth();
  const router = useRouter();
  
  const [allFeedItems, setAllFeedItems] = React.useState<FeedItem[]>([]);
  const [displayedFeed, setDisplayedFeed] = React.useState<FeedItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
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

  React.useEffect(() => {
    setIsLoading(true);
    try {
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      setAllUsers(storedUsers);

      const userPosts: Post[] = storedUsers.flatMap((u: User) => (u.posts || []).map(p => ({ ...p, authorId: u.id, authorName: u.businessName || u.name, authorImage: u.image, type: 'post' })));

      const activeProducts = products.filter(p => p.status === 'Active');

      const combinedFeed: FeedItem[] = [
        ...activeProducts.map(p => ({ ...p, type: p.isAd ? 'announcement' : 'product' } as Product & { type: 'product' | 'announcement' })),
        ...requests.map(r => ({ ...r, type: 'request' } as PublicRequest & { type: 'request' })),
        ...userPosts
      ];
      
      const sorted = sortFeed(combinedFeed);
      setAllFeedItems(sorted);
      setDisplayedFeed(sorted);

      const popularProducts = products.filter(p => !p.isAd && p.reviewCount && p.reviewCount > 50).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 3);
      setTrendingItems(popularProducts);
      
    } catch(e) {
      console.error("Failed to load data for homepage feed.", e);
    } finally {
        setIsLoading(false);
    }
  }, [products, requests, sortFeed]);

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

  const RequestPost = ({ item }: { item: PublicRequest }) => {
    const [isLiked, setIsLiked] = React.useState(false);
    const [likeCount, setLikeCount] = React.useState(0);
    const [showComments, setShowComments] = React.useState(false);
    const [comments, setComments] = React.useState<PostComment[]>([]);
    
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
        const newComment: PostComment = {
            userId: user.id,
            text: comment,
            userName: user?.name || 'Guest',
            userImage: user?.image,
            createdAt: new Date().toISOString()
        };
        setComments(prev => [...prev, newComment]);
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
                 {(likeCount > 0 || comments.length > 0) && (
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
                        <MessageSquare className="mr-2" /> Respond
                    </Button>
                     <Button variant="ghost" className="text-muted-foreground"><Share2 className="mr-2" /> Share</Button>
                </div>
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
            likes: [],
            comments: [],
        };
        
        const updatedPosts = [...(user.posts || []), newPost];
        updateUser({ posts: updatedPosts });
        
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
                                        <DialogDescription>Paste a link to your video (e.g., from YouTube).</DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <Label htmlFor="video-url">Video URL</Label>
                                        <Input id="video-url" placeholder="e.g. https://youtube.com/watch?v=..." value={postVideoUrl} onChange={e => setPostVideoUrl(e.target.value)} />
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button onClick={() => setPostVideoUrl(postVideoUrl)}>Add Video</Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                            <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/requests/post')}><Megaphone className="text-orange-500"/></Button>
                        </div>
                        <Button onClick={handleCreatePost}>Post</Button>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-6">
                {isLoading ? (
                    [...Array(3)].map((_, i) => (
                        <Card key={i} className="p-4">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                            <Skeleton className="h-4 w-full mt-4" />
                            <Skeleton className="h-4 w-3/4 mt-2" />
                            <Skeleton className="h-48 w-full mt-4" />
                        </Card>
                    ))
                ) : displayedFeed.length > 0 ? (
                    displayedFeed.map((item) => {
                        switch(item.type) {
                            case 'product':
                            case 'announcement':
                                return <GenericPost key={item.id} item={item as Post & { type: 'product' | 'announcement' }} />;
                            case 'request':
                                return <RequestPost key={item.id} item={item as PublicRequest} />;
                            case 'post':
                                return <GenericPost key={item.id} item={item as Post} />;
                            default:
                                return null;
                        }
                    })
                ) : (
                    <Card>
                        <CardContent className="p-8 text-center text-muted-foreground">
                            <Rss className="h-12 w-12 mx-auto mb-4" />
                            <h3 className="font-semibold text-lg">The feed is currently empty.</h3>
                            <p className="text-sm">Follow some categories or users to get started!</p>
                        </CardContent>
                    </Card>
                )}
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
                     {trendingItems.length === 0 && (
                          <div className="text-center text-sm text-muted-foreground py-8">
                            <Star className="mx-auto h-8 w-8 mb-2" />
                            <p>No trending items yet.</p>
                          </div>
                    )}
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
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                <LeftSidebar />
                <MainFeed />
                <RightSidebar />
            </div>
        </div>
    </div>
  );
}
