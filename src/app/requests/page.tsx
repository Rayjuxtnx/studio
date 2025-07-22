
'use client';

import * as React from 'react';
import { useRequests } from '@/hooks/use-requests';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { Megaphone, MessageSquare, Tag, User, MapPin, Wallet } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function RequestsPage() {
  const { requests } = useRequests();

  return (
    <div className="bg-muted/40 min-h-screen">
      <section className="bg-card py-20">
        <div className="container mx-auto px-4 text-center">
            <Megaphone className="mx-auto h-16 w-16 text-primary mb-4" />
            <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
                Public Requests Feed
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                Browse what the community is looking for. Respond to requests to make a sale or offer your services.
            </p>
        </div>
      </section>
      
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-6">
            {requests.length > 0 ? (
              requests.map((request) => (
                <Card key={request.id}>
                  <CardHeader className="flex flex-row items-start gap-4">
                    <Avatar>
                      <AvatarImage src={request.requester.image} />
                      <AvatarFallback>
                        <User className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-bold">{request.requester.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                       <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                            <div className="flex items-center gap-1">
                                <Tag className="h-3 w-3" />
                                <span>{request.category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                <span>{request.location}</span>
                            </div>
                            {request.budget && (
                                <div className="flex items-center gap-1">
                                    <Wallet className="h-3 w-3" />
                                    <span>Budget: KES {request.budget.toLocaleString()}</span>
                                </div>
                            )}
                       </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground/90">{request.description}</p>
                  </CardContent>
                  <CardFooter className="flex justify-end">
                    <Button>
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Respond to Request
                    </Button>
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="text-center py-20">
                <Megaphone className="mx-auto h-24 w-24 text-muted-foreground" />
                <h2 className="mt-4 text-2xl font-bold font-headline">The Feed is Quiet</h2>
                <p className="mt-2 text-muted-foreground">No public requests have been posted yet. Be the first!</p>
                <Button asChild className="mt-6">
                    <a href="/#post-request">Post a Request</a>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
