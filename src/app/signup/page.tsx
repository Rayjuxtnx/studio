
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { africanCountries } from '@/lib/countries';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { useDataSaver } from '@/hooks/use-data-saver';
import { cn } from '@/lib/utils';

export default function SignUpPage() {
  const { login } = useAuth();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('buyer');
  const [country, setCountry] = React.useState('');
  const [city, setCity] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const { isDataSaver } = useDataSaver();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const location = city && country ? `${city}, ${country}` : city || country;
    // Fix: Pass email as identifier and also as email for the signup data.
    login({ 
      identifier: email, 
      email, 
      password, 
      name, 
      role, 
      location, 
      // Explicitly pass the site URL for email confirmation
      emailRedirectTo: process.env.NEXT_PUBLIC_SITE_URL 
    }, true);
  };

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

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
      <Card className="relative w-full max-w-md bg-black/40 text-white backdrop-blur-lg border border-white/20 shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-headline text-white">Create an Account</CardTitle>
          <CardDescription className="text-white/80">Join Shop Za Africa and start your journey.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white/90">Full Name</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/90">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="m@example.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-white/90">Phone Number</Label>
              <div className="flex items-center gap-2">
                <Select name="country-code" required>
                  <SelectTrigger className="w-[180px] bg-white/10 border-white/20 text-white focus:ring-primary [&>span]:text-white/90">
                    <SelectValue placeholder="Country Code" />
                  </SelectTrigger>
                  <SelectContent>
                    {africanCountries.map((country) => (
                      <SelectItem key={country.value} value={country.dialCode}>
                        {country.name} ({country.dialCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input id="phone" type="tel" placeholder="712 345 678" required className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary" />
              </div>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                  <Label htmlFor="country" className="text-white/90">Country</Label>
                  <Select required onValueChange={setCountry}>
                    <SelectTrigger id="country" className="bg-white/10 border-white/20 text-white focus:ring-primary [&>span]:text-white/90">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {africanCountries.map((country) => (
                        <SelectItem key={country.value} value={country.name}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="city" className="text-white/90">City</Label>
                    <Input
                        id="city"
                        placeholder="e.g., Nairobi"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"
                    />
                </div>
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="password" className="text-white/90">Password</Label>
              <Input id="password" type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"/>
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
            <div className="space-y-2 relative">
              <Label htmlFor="confirm-password" className="text-white/90">Confirm Password</Label>
              <Input id="confirm-password" type={showPassword ? 'text' : 'password'} required placeholder="Confirm your password" className="bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:ring-primary"/>
            </div>
            <div className="items-top flex space-x-2">
              <Checkbox id="terms" required />
              <div className="grid gap-1.5 leading-none">
                <label
                  htmlFor="terms"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-white/90"
                >
                  I agree to the{' '}
                  <Link href="/terms" className="underline hover:text-primary">
                    Terms and Conditions
                  </Link>
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="text-white/90">I am a...</Label>
              <Select value={role} onValueChange={(value) => setRole(value as UserRole)} defaultValue="buyer">
                <SelectTrigger id="role" className="bg-white/10 border-white/20 text-white focus:ring-primary [&>span]:text-white/90">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buyer">Buyer</SelectItem>
                  <SelectItem value="seller">Seller</SelectItem>
                  <SelectItem value="affiliate">Affiliate</SelectItem>
                  <SelectItem value="shylock">Shylock (Lender)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              Create Account
            </Button>
          </form>
          <div className="mt-4 text-center text-sm text-white/80">
            Already have an account?{' '}
            <Link href="/login" className="underline hover:text-primary">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
