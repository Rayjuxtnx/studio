
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WifiOff } from 'lucide-react';

export default function OfflinePage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <WifiOff className="mx-auto h-12 w-12 text-muted-foreground" />
                    <CardTitle className="mt-4 font-headline text-2xl">You are Offline</CardTitle>
                    <CardDescription>
                        It seems you've lost your internet connection. This app works offline, but some content may not be available until you reconnect.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Any pages you've previously visited should be accessible. Please check your connection and try again.
                    </p>
                    <Button onClick={() => window.location.reload()} className="mt-6">
                        Retry Connection
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
