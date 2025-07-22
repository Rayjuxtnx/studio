
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { MessageSquare, Paperclip, Send, Search, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const mockConversations: any[] = [];
const mockMessages: any = {};

export default function ShylockMessagesPage() {
    const [selectedConversation, setSelectedConversation] = React.useState<any>(null);

    return (
        <div className="h-[calc(100vh-12rem)] md:h-[calc(100vh-8rem)]">
            <h1 className="text-3xl font-bold font-headline mb-8">Borrower Inbox</h1>
            <Card className="h-full flex">
                <div className="w-1/3 min-w-[250px] max-w-[350px] border-r flex flex-col">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold font-headline">Conversations</h2>
                         <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search messages..." className="pl-10 h-9" />
                        </div>
                    </div>
                    <ScrollArea>
                        {mockConversations.length > 0 ? mockConversations.map(conv => (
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
                            <div className="p-4 text-center text-sm text-muted-foreground h-full flex items-center justify-center">
                                No conversations yet.
                            </div>
                        )}
                    </ScrollArea>
                </div>

                <div className="flex-1 flex flex-col">
                    {!selectedConversation ? (
                        <div className="flex-1 flex items-center justify-center text-center">
                            <div className="space-y-2">
                                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
                                <h3 className="text-xl font-semibold">Select a conversation</h3>
                                <p className="text-muted-foreground">Your messages with borrowers will appear here.</p>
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
                                </div>
                            </div>

                            <ScrollArea className="flex-1 p-6 bg-muted/20">
                                {/* Message bubbles would go here */}
                            </ScrollArea>
                            
                            <Separator />

                            <div className="p-4 bg-background space-y-2">
                                <div className="relative">
                                    <Input placeholder="Type your message..." className="pr-20" />
                                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center">
                                         <Button type="button" variant="ghost" size="icon">
                                            <Paperclip className="h-5 w-5" />
                                        </Button>
                                        <Button type="submit" size="sm" className="ml-2">
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Card>
        </div>
    );
}
