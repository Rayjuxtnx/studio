
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDataSaver } from '@/hooks/use-data-saver';

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const supabase = createClient();
  const { isDataSaver } = useDataSaver();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/dashboard/settings`,
    });

    setIsLoading(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Password Reset Email Sent',
        description: 'Please check your email for a link to reset your password.',
      });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center py-12 px-4">
       <div 
        className={cn("absolute inset-0 bg-cover bg-center", isMounted && !isDataSaver && 'bg-auth-background')}
        data-ai-hint="mountains river"
      >
        <div className="absolute inset-0 bg-black/50" />
      </div>

       <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <h1 className="text-8xl lg:text-9xl font-bold font-headline text-white/10 select-none blur-sm">Shop Za Africa</h1>
      </div>

      <Card className="relative w-full max-w-sm bg-black/40 text-white backdrop-blur-lg border border-white/20 shadow-2xl">
        <CardHeader className="text-center">
          <Mail className="mx-auto h-12 w-12 text-primary" />
          <CardTitle className="text-2xl font-headline text-white">Forgot Password?</CardTitle>
          <CardDescription className="text-white/80">
            No problem. Enter your email below and we'll send you a link to reset it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/90">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"
              />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <Button variant="link" asChild className="text-sm text-white/80">
              <Link href="/login">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Login
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
