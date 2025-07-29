
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import type { Report } from '@/lib/types';

export default function AccountFrozenPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const supabase = createClient();
    const [appealMessage, setAppealMessage] = React.useState('');
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    React.useEffect(() => {
        // Redirect if there's no user or the user is not frozen
        if (user && user.status !== 'frozen') {
            router.replace('/dashboard');
        }
         if (!user) {
            router.replace('/login');
        }
    }, [user, router]);

    const handleSubmitAppeal = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (!user) {
            toast({ title: "Not logged in", variant: "destructive"});
            setIsSubmitting(false);
            return;
        }

        if (appealMessage.trim().length < 20) {
            toast({
                title: 'Message too short',
                description: 'Please provide a more detailed explanation for your appeal.',
                variant: 'destructive',
            });
            setIsSubmitting(false);
            return;
        }

        const newReport: Omit<Report, 'id' | 'date'> = {
            type: 'User',
            reason: 'Account Suspension Appeal',
            details: appealMessage,
            reporter_id: user.id,
            reporter_name: user.name,
            target_id: user.id, // The user is reporting about themselves
            target_name: user.name,
            target_image: user.image,
            status: 'Pending',
        };

        const { error } = await supabase.from('reports').insert([newReport]);
        
        if (error) {
             toast({
                title: 'Error',
                description: 'Could not submit your appeal. Please try again.',
                variant: 'destructive',
            });
            setIsSubmitting(false);
        } else {
            toast({
                title: 'Appeal Submitted',
                description: 'Your appeal is under review. Please check back after 24 hours.',
            });
            router.push('/');
        }
    };

    if (!user) {
        return null; // or a loading skeleton
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <ShieldAlert className="mx-auto h-12 w-12 text-destructive" />
                    <CardTitle className="mt-4 font-headline text-2xl">Your Account is Suspended</CardTitle>
                    <CardDescription>
                        Access to your account has been temporarily frozen due to a violation of our terms of service.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmitAppeal} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="appeal-message">
                                If you believe this is a mistake, you can submit an appeal for review.
                            </Label>
                            <Textarea
                                id="appeal-message"
                                placeholder="Please explain why your account should be reinstated..."
                                className="min-h-[120px]"
                                value={appealMessage}
                                onChange={(e) => setAppealMessage(e.target.value)}
                                required
                                disabled={isSubmitting}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            <Send className="mr-2 h-4 w-4" />
                            {isSubmitting ? 'Submitting...' : 'Submit Appeal'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
