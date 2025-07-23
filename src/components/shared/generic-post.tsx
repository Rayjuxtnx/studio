

'use client';

import * as React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { MessageCircle, ThumbsUp, Share2, User as UserIcon, Video, Facebook, Twitter, Link as LinkIcon } from 'lucide-react';
import type { Post, User, PostComment, PostLike, Notification } from '@/lib/types';
import Link from 'next/link';
import { TimeAgo } from './time-ago';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

const CommentSection = ({ comments, onCommentSubmit, user, isClosed = false }: { comments: PostComment[], onCommentSubmit: (comment: string) => void, user: User | null, isClosed?: boolean }) => {
    const [newComment, setNewComment] = React.useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            onCommentSubmit(newComment);
            setNewComment('');
        }
    };

    return (
        <div className="p-4 pt-2 w-full">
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
                        <Button type="submit" size="sm" className="mt-2" disabled={!user || !newComment.trim()}>Post</Button>
                    </div>
                </form>
             )}
        </div>
    );
};

export function GenericPost({ item }: { item: Post }) {
    const { user, updateUser } = useAuth();
    const { toast } = useToast();

    // Ensure likes and comments are always arrays
    const itemLikes = Array.isArray(item.likes) ? item.likes : [];
    const itemComments = Array.isArray(item.comments) ? item.comments : [];

    const [isLiked, setIsLiked] = React.useState(user ? itemLikes.some(like => like.userId === user.id) : false);
    const [likes, setLikes] = React.useState(itemLikes);
    const [showComments, setShowComments] = React.useState(false);
    const [comments, setComments] = React.useState(itemComments);
    
    React.useEffect(() => {
        const currentLikes = Array.isArray(item.likes) ? item.likes : [];
        setIsLiked(user ? currentLikes.some(like => like.userId === user.id) : false);
        setLikes(currentLikes);
        setComments(Array.isArray(item.comments) ? item.comments : []);
    }, [item, user]);


    const updatePostInLocalStorage = (updatedPost: Post, newNotification?: Notification) => {
        const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        const authorIndex = allUsers.findIndex(u => u.id === updatedPost.authorId);
        
        if (authorIndex > -1) {
            const author = allUsers[authorIndex];
            const postIndex = author.posts?.findIndex(p => p.id === updatedPost.id);
            if (author.posts && postIndex !== undefined && postIndex > -1) {
                author.posts[postIndex] = updatedPost;
                
                // Add notification to the post author if it's not the current user
                if (newNotification && author.id !== user?.id) {
                    author.notifications = [newNotification, ...(author.notifications || [])];
                }

                localStorage.setItem('users', JSON.stringify(allUsers));
                window.dispatchEvent(new StorageEvent('storage', {key: 'users'}));
            }
        }
    };


    const handleLike = () => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to like a post.", variant: "destructive" });
            return;
        }
        
        let updatedLikes: PostLike[];
        let newNotification: Notification | undefined = undefined;

        if (isLiked) {
            updatedLikes = likes.filter(like => like.userId !== user.id);
        } else {
            updatedLikes = [...likes, { userId: user.id, userName: user.name, createdAt: new Date().toISOString() }];
            newNotification = {
                type: 'like',
                message: `<b>${user.name}</b> liked your post.`,
                createdAt: new Date().toISOString(),
                isRead: false,
            }
        }
        
        setLikes(updatedLikes);
        setIsLiked(!isLiked);

        updatePostInLocalStorage({ ...item, likes: updatedLikes }, newNotification);
    };

    const handleCommentSubmit = (commentText: string) => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to comment.", variant: "destructive" });
            return;
        }
        const newComment: PostComment = {
            userId: user.id,
            userName: user.name,
            userImage: user.image,
            text: commentText,
            createdAt: new Date().toISOString(),
        };
        const updatedComments = [...comments, newComment];
        setComments(updatedComments);
        
        const newNotification: Notification = {
            type: 'comment',
            message: `<b>${user.name}</b> commented on your post: "${commentText.substring(0, 30)}..."`,
            createdAt: new Date().toISOString(),
            isRead: false,
        };

        updatePostInLocalStorage({ ...item, comments: updatedComments }, newNotification);
    };

    const handleShare = (platform: 'whatsapp' | 'twitter' | 'facebook' | 'copy') => {
        const postUrl = `${window.location.origin}/seller/${item.authorId}`; // Simplified URL
        const text = encodeURIComponent(`Check out this post from ${item.authorName} on Shop Za Africa: ${item.text}`);
        let url = '';

        switch(platform) {
            case 'whatsapp':
                url = `https://wa.me/?text=${text}%20${postUrl}`;
                window.open(url, '_blank');
                break;
            case 'twitter':
                url = `https://twitter.com/intent/tweet?text=${text}&url=${postUrl}`;
                window.open(url, '_blank');
                break;
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}&quote=${text}`;
                window.open(url, '_blank');
                break;
            case 'copy':
                navigator.clipboard.writeText(postUrl);
                toast({ title: "Link Copied!", description: "The post link is now on your clipboard." });
                break;
        }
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
                {(likes.length > 0 || comments.length > 0) && (
                    <div className="px-2 pb-1 w-full flex justify-between items-center text-xs text-muted-foreground">
                        <span>{likes.length > 0 ? `${likes.length} ${likes.length === 1 ? 'like' : 'likes'}` : ''}</span>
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
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="ghost" className="text-muted-foreground"><Share2 className="mr-2" /> Share</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-xs">
                            <DialogHeader>
                                <DialogTitle>Share this post</DialogTitle>
                            </DialogHeader>
                            <div className="flex justify-around py-4">
                                <Button variant="outline" size="icon" className="h-16 w-16" onClick={() => handleShare('whatsapp')}><svg role="img" viewBox="0 0 24 24" className="h-8 w-8 text-green-500 fill-current"><title>WhatsApp</title><path d="M12.04 2.01C6.58 2.01 2.13 6.46 2.13 11.92c0 1.77.46 3.44 1.28 4.92L2 22l5.25-1.38c1.41.78 3.02 1.21 4.75 1.21h.01c5.46 0 9.91-4.45 9.91-9.91c0-5.46-4.45-9.91-9.91-9.91M17.52 15.3c-.28-.14-1.66-.82-1.91-.91c-.26-.1-.44-.14-.63.14c-.19.28-.72.91-.89 1.1c-.16.19-.32.21-.6.07c-.28-.14-1.18-.43-2.25-1.39c-.83-.75-1.4-1.67-1.56-1.95c-.16-.28-.02-.43.12-.57c.13-.13.28-.32.42-.48c.14-.16.19-.28.28-.46c.1-.19.05-.36-.02-.5c-.07-.14-.63-1.52-.86-2.08c-.23-.56-.46-.48-.63-.49c-.16-.01-.35-.01-.52-.01c-.18 0-.46.07-.7.35c-.24.28-.92 1.02-1.11 2.4c-.19 1.38.16 2.78.3 3c.14.21 1.74 2.8 4.22 3.72c.59.22 1.05.35 1.42.45c.66.16 1.26.12 1.73.07c.52-.05 1.66-.68 1.9-1.36c.24-.68.24-1.26.16-1.4c-.07-.15-.25-.23-.52-.37"/></svg></Button>
                                <Button variant="outline" size="icon" className="h-16 w-16" onClick={() => handleShare('facebook')}><Facebook className="h-8 w-8 text-blue-600" /></Button>
                                <Button variant="outline" size="icon" className="h-16 w-16" onClick={() => handleShare('twitter')}><Twitter className="h-8 w-8 text-sky-500" /></Button>
                                <Button variant="outline" size="icon" className="h-16 w-16" onClick={() => handleShare('copy')}><LinkIcon className="h-8 w-8 text-gray-500" /></Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
                {showComments && <CommentSection comments={comments} onCommentSubmit={handleCommentSubmit} user={user} />}
            </CardFooter>
        </Card>
    );
};
