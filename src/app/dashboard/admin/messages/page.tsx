
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Search, User, Flag, UserX, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User as AppUser, Post, PostComment } from '@/lib/types';
import { TimeAgo } from '@/components/shared/time-ago';
import { createClient } from '@/lib/supabase/client';

type ConversationView = {
    id: string; // post id
    participant: {
        id: string;
        name: string;
        image?: string;
    };
    lastMessage: {
        text: string;
    };
    messages: PostComment[];
    status: 'flagged' | 'normal';
    postText: string;
}


export default function AdminMessagesPage() {
    const [conversations, setConversations] = React.useState<ConversationView[]>([]);
    const [selectedConversation, setSelectedConversation] = React.useState<ConversationView | null>(null);
    const { toast } = useToast();
    const supabase = createClient();

    React.useEffect(() => {
        const fetchPostsWithComments = async () => {
            try {
                const { data: usersWithPosts, error } = await supabase
                    .from('users')
                    .select('id, name, image, posts')
                    .not('posts', 'is', null);

                if (error) throw error;
                
                const allPostsWithComments = usersWithPosts.flatMap(user =>
                    (user.posts || []).filter(post => post.comments && post.comments.length > 0).map(post => ({...post, author: user}))
                );
                
                const convs: ConversationView[] = allPostsWithComments.map(post => ({
                    id: post.id,
                    participant: {
                        id: post.author.id,
                        name: post.author.name,
                        image: post.author.image,
                    },
                    lastMessage: { text: post.comments[post.comments.length - 1].text },
                    messages: post.comments,
                    status: 'normal', // Can be enhanced with flagging logic later
                    postText: post.text
                }));
                
                setConversations(convs.sort((a, b) => new Date(b.messages[b.messages.length - 1].createdAt).getTime() - new Date(a.messages[a.messages.length - 1].createdAt).getTime()));

            } catch (e) {
                console.error("Failed to load posts for moderation", e);
                toast({ title: 'Error', description: 'Could not fetch comment threads.' });
            }
        };

        fetchPostsWithComments();
    }, [supabase, toast]);
    
    const handleModerationAction = (action: string) => {
        toast({
            title: `Action: ${action}`,
            description: `The conversation has been ${action.toLowerCase()}.`,
        });
    }

    return (
    <div className="space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold font-headline">Comment Moderation</h1>
                <p className="text-muted-foreground">Monitor, review, and take action on user comments.</p>
            </div>
        </div>

        <div className="h-[calc(100vh-16rem)] md:h-[calc(100vh-14rem)]">
            <Card className="h-full flex">
                <div className="w-1/3 min-w-[250px] max-w-[400px] border-r flex flex-col">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold font-headline">Comment Threads</h2>
                         <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search by user or content..." className="pl-10 h-9" />
                        </div>
                    </div>
                    <ScrollArea>
                        {conversations.length > 0 ? conversations.map(conv => (
                            <div
                                key={conv.id}
                                className={cn(
                                    "p-4 flex items-start gap-4 cursor-pointer hover:bg-muted/50",
                                    selectedConversation?.id === conv.id && "bg-muted"
                                )}
                                onClick={() => setSelectedConversation(conv)}
                            >
                                <Avatar>
                                    <AvatarImage src={conv.participant.image} alt={conv.participant.name} />
                                    <AvatarFallback><User /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1 overflow-hidden">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold truncate">{conv.participant.name}</p>
                                        {conv.status === 'flagged' && <Badge variant="destructive">Flagged</Badge>}
                                    </div>
                                    <p className="text-sm text-muted-foreground truncate">{conv.lastMessage.text}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">No comments to moderate.</div>
                        )}
                    </ScrollArea>
                </div>

                <div className="flex-1 flex flex-col">
                    {!selectedConversation ? (
                        <div className="flex-1 flex items-center justify-center text-center">
                            <div className="space-y-2">
                                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
                                <h3 className="text-xl font-semibold">Select a conversation</h3>
                                <p className="text-muted-foreground">Comments will appear here for review.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b flex items-center gap-4">
                                <Avatar>
                                    <AvatarImage src={selectedConversation.participant.image} alt={selectedConversation.participant.name} />
                                    <AvatarFallback><User /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h3 className="font-bold">{selectedConversation.participant.name}</h3>
                                    <p className="text-xs text-muted-foreground truncate">Original Post: "{selectedConversation.postText}"</p>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline">Moderation Actions</Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Take Action</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => handleModerationAction('Flagged')}>
                                            <Flag className="mr-2 h-4 w-4" /> Flag Conversation
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleModerationAction('Resolved')}>
                                            <ShieldCheck className="mr-2 h-4 w-4" /> Mark as Resolved
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-destructive" onClick={() => handleModerationAction('Muted')}>
                                            <UserX className="mr-2 h-4 w-4" /> Mute User
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>

                            <ScrollArea className="flex-1 p-6 bg-muted/20">
                                <div className="space-y-6">
                                    {selectedConversation.messages.map((msg: PostComment, index: number) => (
                                        <div
                                            key={index}
                                            className="flex items-start gap-2"
                                        >
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={msg.userImage} />
                                                <AvatarFallback><User /></AvatarFallback>
                                            </Avatar>
                                             <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-sm">{msg.userName}</p>
                                                    <p className="text-xs text-muted-foreground"><TimeAgo date={msg.createdAt} /></p>
                                                </div>
                                                <div
                                                    className="max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg bg-background border"
                                                >
                                                    <p className="text-sm">{msg.text}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </>
                    )}
                </div>
            </Card>
        </div>
    </div>
    );
}
