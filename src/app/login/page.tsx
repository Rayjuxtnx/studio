
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import * as React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useDataSaver } from '@/hooks/use-data-saver';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function LoginPage() {
  const { login, loginWithPasskey } = useAuth();
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [adminPasskey, setAdminPasskey] = React.useState(new Array(6).fill(''));
  const [isPasskeyDialogOpen, setIsPasskeyDialogOpen] = React.useState(false);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);


  const { isDataSaver } = useDataSaver();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login({ identifier, password }, false);
  };
  
  const handleAdminPasskeyLogin = () => {
    const passkeyString = adminPasskey.join('');
    loginWithPasskey(passkeyString);
    setIsPasskeyDialogOpen(false); // Close dialog on attempt
  };

  const handlePasskeyChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setAdminPasskey([...adminPasskey.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.nextSibling && element.value) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handlePasskeyKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !adminPasskey[index] && inputRefs.current[index - 1]) {
        inputRefs.current[index - 1]?.focus();
    }
  }

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  
  const fullPasskey = adminPasskey.join('');

  return (
    <div className="relative flex items-center justify-center min-h-[calc(100vh-128px)] py-12 px-4 overflow-hidden">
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
          <CardTitle className="text-2xl font-headline text-white">Welcome Back!</CardTitle>
          <CardDescription className="text-white/80">Log in to your Shop Za Africa account.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-white/90">Email or National ID</Label>
              <Input 
                id="identifier" 
                type="text" 
                placeholder="Email or National ID" 
                required 
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-white/90">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-white/80 underline hover:text-primary"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password" 
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 bottom-1 h-7 w-7 text-white/70 hover:text-white"
                  onClick={togglePasswordVisibility}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Log In
            </Button>
          </form>

          <div className="my-4 flex items-center">
            <Separator className="flex-1 bg-white/20" />
            <span className="mx-4 text-xs text-white/70">OR</span>
            <Separator className="flex-1 bg-white/20" />
          </div>

          <Dialog open={isPasskeyDialogOpen} onOpenChange={setIsPasskeyDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="w-full bg-secondary/80 text-secondary-foreground hover:bg-secondary">
                Admin Login
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Admin Access</DialogTitle>
                <DialogDescription>
                  Enter your 6-digit passkey to access the admin dashboard.
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center space-x-2 py-4 justify-center">
                {adminPasskey.map((data, index) => {
                    return (
                        <Input
                            key={index}
                            type="text"
                            maxLength={1}
                            className="w-12 h-12 text-center text-lg font-semibold"
                            value={data}
                            onChange={e => handlePasskeyChange(e.target, index)}
                            onKeyDown={e => handlePasskeyKeyDown(e, index)}
                            onFocus={e => e.target.select()}
                            ref={el => inputRefs.current[index] = el}
                        />
                    );
                })}
              </div>
              <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => setIsPasskeyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" onClick={handleAdminPasskeyLogin} disabled={fullPasskey.length !== 6}>
                  Login
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="mt-4 text-center text-sm text-white/80">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="underline hover:text-primary">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
