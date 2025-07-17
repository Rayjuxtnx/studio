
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
        status: 'active'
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
            text: 'I found a discrepancy in the invoice, please review.',
            timestamp: '2024-08-01T09:30:00Z',
        },
        status: 'flagged'
    }
];

const mockMessages = {
    'conv_1': [
        { id: 'msg_1_1', senderId: 'current_user', text: 'Hi Adjoa, I am interested in placing a bulk order for your Kente scarves. Can we discuss a wholesale price?', timestamp: '2024-08-01T10:00:00Z' },
        { id: 'msg_1_2', senderId: 'user_2', text: 'Sounds great! I can offer a 10% discount for a bulk order of 20 or more scarves.', timestamp: '2024-08-01T10:05:00Z' },
    ],
    'conv_2': [
         { id: 'msg_2_1', senderId: 'current_user', text: 'Okay, I will get back to you by the end of the day.', timestamp: '2024-08-01T09:30:00Z' },
         { id: 'msg_2_2', senderId: 'user_3', text: 'I found a discrepancy in the invoice, please review.', timestamp: '2024-08-01T09:30:00Z' },
    ],
};


export default function AdminMessagesPage() {
    const [selectedConversation, setSelectedConversation] = React.useState(mockConversations[0]);
    const { toast } = useToast();
    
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
                <h1 className="text-2xl font-bold font-headline">Message Moderation</h1>
                <p className="text-muted-foreground">Monitor, review, and take action on user communications.</p>
            </div>
        </div>

        <div className="h-[calc(100vh-16rem)] md:h-[calc(100vh-14rem)]">
            <Card className="h-full flex">
                <div className="w-1/3 min-w-[250px] max-w-[400px] border-r flex flex-col">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold font-headline">All Conversations</h2>
                         <div className="relative mt-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search by user or content..." className="pl-10 h-9" />
                        </div>
                    </div>
                    <ScrollArea>
                        {mockConversations.map(conv => (
                            <div
                                key={conv.id}
                                className={cn(
                                    "p-4 flex items-start gap-4 cursor-pointer hover:bg-muted/50",
                                    selectedConversation.id === conv.id && "bg-muted"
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
                        ))}
                    </ScrollArea>
                </div>

                <div className="flex-1 flex flex-col">
                    {!selectedConversation ? (
                        <div className="flex-1 flex items-center justify-center text-center">
                            <div className="space-y-2">
                                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground" />
                                <h3 className="text-xl font-semibold">Select a conversation</h3>
                                <p className="text-muted-foreground">Messages will appear here for review.</p>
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
                                    <p className="text-xs text-muted-foreground">ID: {selectedConversation.participant.id}</p>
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
                                    {(mockMessages as any)[selectedConversation.id].map((msg: any, index: number) => (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                "flex items-end gap-2",
                                                index % 2 === 0 ? "justify-start" : "justify-end"
                                            )}
                                        >
                                            {index % 2 === 0 && (
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={selectedConversation.participant.image} />
                                                    <AvatarFallback><User /></AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div
                                                className={cn(
                                                    "max-w-xs md:max-w-md lg:max-w-lg p-3 rounded-lg",
                                                    index % 2 !== 0
                                                        ? "bg-primary text-primary-foreground"
                                                        : "bg-background border"
                                                )}
                                            >
                                                <p className="text-sm">{msg.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                            
                            <div className="p-4 bg-background border-t">
                                <p className="text-center text-sm text-muted-foreground">Admin message box is disabled in review mode.</p>
                            </div>
                        </>
                    )}
                </div>
            </Card>
        </div>
    </div>
    );
}
