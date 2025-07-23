
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { FileUp, MessageSquare, Paperclip, Send, FileText, User, Search, Sparkles, Smile, Video, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { generateReply } from '@/ai/flows/generate-message-reply';
import { useAuth } from '@/hooks/use-auth';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import type { User as AppUser, Post, PostComment } from '@/lib/types';
import { TimeAgo } from '@/components/shared/time-ago';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type ConversationView = {
    id: string; // post id
    participant: {
        id: string;
        name: string;
        image?: string;
    };
    lastMessage: PostComment;
    messages: PostComment[];
    postText: string;
}

const businessEmojis = ['👍', '🤝', '😊', '🎉', '💰', '📈', '📅', '✅', '📦', '🚚', '💡', '💼'];


export default function MessagesPage() {
    const { user, updateUser } = useAuth();
    const [conversations, setConversations] = React.useState<ConversationView[]>([]);
    const [selectedConversation, setSelectedConversation] = React.useState<ConversationView | null>(null);
    const { toast } = useToast();
    const [message, setMessage] = React.useState('');
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');

    React.useEffect(() => {
        if (!user) return;
        try {
            const allPostsWithComments = (user.posts || []).filter(post => post.comments && post.comments.length > 0);
            
            const convs: ConversationView[] = allPostsWithComments.map(post => {
                const lastComment = post.comments[post.comments.length - 1];
                return {
                    id: post.id,
                    participant: {
                        id: lastComment.userId,
                        name: lastComment.userName,
                        image: lastComment.userImage,
                    },
                    lastMessage: lastComment,
                    messages: post.comments,
                    postText: post.text,
                }
            });
            
            const sortedConvs = convs.sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());
            setConversations(sortedConvs);
            
            // Refresh selected conversation data if it exists
            if (selectedConversation) {
                const updatedSelected = sortedConvs.find(c => c.id === selectedConversation.id);
                if (updatedSelected) {
                    setSelectedConversation(updatedSelected);
                } else {
                    setSelectedConversation(null); // Deselect if conversation disappeared
                }
            }

        } catch (e) {
            console.error("Failed to load posts for messaging", e);
        }
    }, [user, user?.posts]);
    
    const handleGenerateReply = async () => {
        if (!selectedConversation || !user) return;
        setIsGenerating(true);
        try {
            const conversationHistory = selectedConversation.messages
                .map((msg: any) => `${msg.userName}: ${msg.text}`)
                .join('\n');

            const result = await generateReply({
                conversationHistory,
                sellerName: user.name,
            });

            if (result.reply) {
                setMessage(result.reply);
                toast({ title: "Reply Generated!", description: "AI has drafted a response for you."});
            } else {
                 toast({ title: "Error", description: "Could not generate a reply.", variant: 'destructive'});
            }
        } catch (error) {
            toast({ title: "Error", description: "An error occurred while generating the reply.", variant: 'destructive'});
        } finally {
            setIsGenerating(false);
        }
    }
    
    const handleSendMessage = () => {
        if (!user || !selectedConversation || !message.trim()) return;

        const newComment: PostComment = {
            userId: user.id,
            userName: user.name,
            userImage: user.image,
            text: message.trim(),
            createdAt: new Date().toISOString(),
        };

        // "Notes to Self" is a local-only concept, no need to persist to other users
        if (selectedConversation.id === 'notes-to-self') {
            setSelectedConversation(prev => {
                if (!prev) return null;
                const newMessages = [...prev.messages, newComment];
                return {
                    ...prev,
                    messages: newMessages,
                    lastMessage: newComment,
                };
            });
            setMessage('');
            return;
        }

        const updatedPosts = (user.posts || []).map(post => {
            if (post.id === selectedConversation.id) {
                return {
                    ...post,
                    comments: [...(post.comments || []), newComment],
                };
            }
            return post;
        });

        // Optimistically update the UI
        setSelectedConversation(prev => {
            if (!prev) return null;
            return {
                ...prev,
                messages: [...prev.messages, newComment],
                lastMessage: newComment,
            };
        });

        updateUser({ posts: updatedPosts });
        setMessage('');
    };

    const handleEmojiClick = (emoji: string) => {
        setMessage(prev => prev + emoji);
    }
    
    const notesToSelfConversation: ConversationView | null = user ? {
        id: 'notes-to-self',
        participant: {
            id: user.id,
            name: 'Notes to Self',
            image: user.image
        },
        lastMessage: {
            userId: user.id,
            text: 'Keep your notes and links here.',
            userName: user.name,
            createdAt: new Date().toISOString()
        },
        messages: [],
        postText: 'Your personal message space'
    } : null;

    const filteredConversations = [
        ...(notesToSelfConversation ? [notesToSelfConversation] : []),
        ...conversations
    ].filter(conv =>
        conv.participant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.lastMessage.text.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)]">
            <Card className="h-full flex">
                {/* Sidebar with conversations */}
                <div className="w-1/3 min-w-[250px] max-w-[350px] border-r flex flex-col">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold font-headline">Inbox</h2>
                         <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input 
                                placeholder="Search messages..." 
                                className="pl-10 h-9"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <ScrollArea>
                        {filteredConversations.length > 0 ? filteredConversations.map(conv => (
                            <div
                                key={conv.id}
                                className={cn(
                                    "p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/50",
                                    selectedConversation?.id === conv.id && "bg-muted"
                                )}
                                onClick={() => setSelectedConversation(conv)}
                            >
                                <Avatar>
                                    <AvatarImage src={conv.participant.image} alt={conv.participant.name} />
                                    <AvatarFallback><User /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1 overflow-hidden">
                                    <p className="font-semibold truncate">{conv.participant.name}</p>
                                    <p className="text-sm text-muted-foreground truncate">{conv.lastMessage.text}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">No messages found.</div>
                        )}
                    </ScrollArea>
                </div>

                {/* Main chat window */}
                <div className="flex-1 flex flex-col">
                    {!selectedConversation ? (
                        <div className="flex-1 flex items-center justify-center text-center">
                            <div className="space-y-2">
                                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
                                <h3 className="text-xl font-semibold">Select a conversation</h3>
                                <p className="text-muted-foreground">Your messages will appear here.</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 border-b flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <Avatar>
                                        <AvatarImage src={selectedConversation.participant.image} alt={selectedConversation.participant.name} />
                                        <AvatarFallback><User /></AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <h3 className="font-bold">{selectedConversation.participant.name}</h3>
                                        {selectedConversation.id !== 'notes-to-self' && (
                                            <p className="text-xs text-muted-foreground truncate">Commented on: "{selectedConversation.postText}"</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon" disabled><Phone className="h-5 w-5"/></Button>
                                    <Button variant="ghost" size="icon" disabled><Video className="h-5 w-5"/></Button>
                                </div>
                            </div>

                            <ScrollArea className="flex-1 p-6">
                                <div className="space-y-6">
                                    {selectedConversation.messages.map((msg: PostComment, index: number) => (
                                        <div
                                            key={index}
                                            className={cn(
                                                "flex items-end gap-2",
                                                msg.userId === user?.id ? "justify-end" : "justify-start"
                                            )}
                                        >
                                            {msg.userId !== user?.id && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={msg.userImage} />
                                                    <AvatarFallback><User /></AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className="flex-1 max-w-xs md:max-w-md lg:max-w-lg">
                                                <div className="flex items-center gap-2 mb-1" style={{ justifyContent: msg.userId === user?.id ? 'flex-end' : 'flex-start' }}>
                                                    {msg.userId !== user?.id && <p className="font-semibold text-sm">{msg.userName}</p>}
                                                    <p className="text-xs text-muted-foreground"><TimeAgo date={msg.createdAt} /></p>
                                                </div>
                                                <div
                                                    className={cn(
                                                        "p-3 rounded-lg",
                                                        msg.userId === user?.id
                                                            ? "bg-primary text-primary-foreground"
                                                            : "bg-muted"
                                                    )}
                                                >
                                                    <p className="text-sm">{msg.text}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                            
                            <Separator />

                             <div className="p-4 bg-background space-y-2">
                                <div className="relative">
                                    <Textarea
                                        placeholder="Type your message or generate one with AI..."
                                        className="pr-24"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendMessage();
                                            }
                                        }}
                                        rows={1}
                                    />
                                     <div className="absolute right-2 bottom-2 flex items-center">
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon">
                                                    <Smile className="h-5 w-5" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-2">
                                                <div className="grid grid-cols-6 gap-1">
                                                    {businessEmojis.map(emoji => (
                                                        <Button key={emoji} variant="ghost" size="icon" className="text-xl" onClick={() => handleEmojiClick(emoji)}>
                                                            {emoji}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                        <Button type="button" size="sm" className="ml-2" onClick={handleSendMessage}>
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={handleGenerateReply} disabled={isGenerating}>
                                        {isGenerating ? <LoadingSpinner className="mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                        {isGenerating ? 'Generating...' : 'Generate Reply'}
                                    </Button>
                                    <Button variant="ghost" size="icon">
                                        <Paperclip className="h-5 w-5" />
                                        <input type="file" className="sr-only" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
}
