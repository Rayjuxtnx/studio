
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
import { MessageCircle, ThumbsUp, Share2, User as UserIcon, Video } from 'lucide-react';
import type { Post, User } from '@/lib/types';
import Link from 'next/link';
import { TimeAgo } from './time-ago';
import Image from 'next/image';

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

export function GenericPost({ item }: { item: Post }) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [isLiked, setIsLiked] = React.useState(false);
    const [likeCount, setLikeCount] = React.useState(item.likes || 0);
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
