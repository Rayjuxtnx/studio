
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { FileUp, MessageSquare, Paperclip, Send, FileText, User, Search, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { generateReply } from '@/ai/flows/generate-message-reply';
import { useAuth } from '@/hooks/use-auth';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const mockConversations = [
    {
        id: 'conv_1',
        participant: {
            id: 'user_2',
            name: 'Adjoa Creations',
            image: 'https://placehold.co/100x100.png',
        },
        lastMessage: {
            id: 'msg_1_2',
            senderId: 'user_2',
            text: 'Sounds great! I can offer a 10% discount for a bulk order of 20 or more scarves.',
            timestamp: '2024-08-01T10:05:00Z',
        },
    },
    {
        id: 'conv_2',
        participant: {
            id: 'user_3',
            name: 'Yirgacheffe Gold',
            image: 'https://placehold.co/100x100.png',
        },
        lastMessage: {
            id: 'msg_2_1',
            senderId: 'current_user',
            text: 'Okay, I will get back to you by the end of the day.',
            timestamp: '2024-08-01T09:30:00Z',
        },
    }
];

const mockMessages = {
    'conv_1': [
        { id: 'msg_1_1', senderId: 'current_user', text: 'Hi Adjoa, I am interested in placing a bulk order for your Kente scarves. Can we discuss a wholesale price?', timestamp: '2024-08-01T10:00:00Z' },
        { id: 'msg_1_2', senderId: 'user_2', text: 'Sounds great! I can offer a 10% discount for a bulk order of 20 or more scarves.', timestamp: '2024-08-01T10:05:00Z' },
    ],
    'conv_2': [
         { id: 'msg_2_1', senderId: 'current_user', text: 'Okay, I will get back to you by the end of the day.', timestamp: '2024-08-01T09:30:00Z' },
    ],
};


export default function MessagesPage() {
    const [selectedConversation, setSelectedConversation] = React.useState(mockConversations[0]);
    const { toast } = useToast();
    const { user } = useAuth();
    const [message, setMessage] = React.useState('');
    const [isGenerating, setIsGenerating] = React.useState(false);
    
    const handleGenerateReply = async () => {
        if (!selectedConversation || !user) return;
        setIsGenerating(true);
        try {
            const conversationHistory = (mockMessages as any)[selectedConversation.id]
                .map((msg: any) => `${msg.senderId === 'current_user' ? user.name : selectedConversation.participant.name}: ${msg.text}`)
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

    return (
        <div className="h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)]">
            <Card className="h-full flex">
                {/* Sidebar with conversations */}
                <div className="w-1/3 min-w-[250px] max-w-[350px] border-r flex flex-col">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold font-headline">Inbox</h2>
                         <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search messages..." className="pl-10 h-9" />
                        </div>
                    </div>
                    <ScrollArea>
                        {mockConversations.map(conv => (
                            <div
                                key={conv.id}
                                className={cn(
                                    "p-4 flex items-center gap-4 cursor-pointer hover:bg-muted/50",
                                    selectedConversation.id === conv.id && "bg-muted"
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
                        ))}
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
                            <div className="p-4 border-b flex items-center gap-4">
                                <Avatar>
                                    <AvatarImage src={selectedConversation.participant.image} alt={selectedConversation.participant.name} />
                                    <AvatarFallback><User /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h3 className="font-bold">{selectedConversation.participant.name}</h3>
                                    <p className="text-xs text-green-500">Online</p>
                                </div>
                            </div>

                            <ScrollArea className="flex-1 p-6">
                                <div className="space-y-6">
                                    {(mockMessages as any)[selectedConversation.id].map((msg: any) => (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                "flex items-end gap-2",
                                                msg.senderId === 'current_user' ? "justify-end" : "justify-start"
                                            )}
                                        >
                                            {msg.senderId !== 'current_user' && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={selectedConversation.participant.image} />
                                                    <AvatarFallback><User /></AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div
                                                className={cn(
                                                    "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg",
                                                    msg.senderId === 'current_user'
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-muted"
                                                )}
                                            >
                                                <p className="text-sm">{msg.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                            
                            <Separator />

                            <div className="p-4 bg-background space-y-2">
                                <div className="relative">
                                    <Input 
                                        placeholder="Type your message or generate one with AI..." 
                                        className="pr-28"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)} 
                                    />
                                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
                                         <Button type="button" variant="ghost" size="icon">
                                            <Paperclip className="h-5 w-5" />
                                            <span className="sr-only">Attach File</span>
                                        </Button>
                                        <Button type="submit" size="sm" className="ml-2">
                                            <Send className="h-4 w-4 mr-2" />
                                            Send
                                        </Button>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" onClick={handleGenerateReply} disabled={isGenerating}>
                                    {isGenerating ? <LoadingSpinner className="mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    {isGenerating ? 'Generating...' : 'Generate Reply'}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
}
