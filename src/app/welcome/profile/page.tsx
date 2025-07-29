
'use client';

import * as React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export default function ProfileSetupPage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    
    const [name, setName] = React.useState('');
    const [businessName, setBusinessName] = React.useState('');
    const [bio, setBio] = React.useState('');
    const [imagePreview, setImagePreview] = React.useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        // Redirect if not logged in or user is somehow null
        if (!user) {
            router.replace('/login');
        } else {
            setName(user.name);
            setBusinessName(user.businessName || '');
            setBio(user.bio || '');
            setImagePreview(user.image || null);
        }
    }, [user, router]);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleContinue = async () => {
        if (!name.trim()) {
            toast({
                title: 'Name Required',
                description: 'Please enter your full name or business name.',
                variant: 'destructive',
            });
            return;
        }

        await updateUser({ name, bio, businessName, image: imagePreview || undefined });
        
        toast({
            title: 'Profile Updated!',
            description: 'Your profile information has been saved.',
        });

        // For sellers/shylocks/affiliates, go to payout setup. For buyers, go to dashboard.
        if (user?.role === 'seller' || user?.role === 'shylock' || user?.role === 'affiliate') {
             if (user.role === 'seller' && !user.sellerCategory) {
                router.push('/welcome/seller-category');
            } else {
                router.push('/welcome/payouts');
            }
        } else {
            router.push('/dashboard');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Welcome! Let's set up your profile.</CardTitle>
                    <CardDescription>This information will be visible to buyers and clients on the platform.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                            <Avatar className="h-32 w-32">
                                <AvatarImage src={imagePreview || ''} alt={name} />
                                <AvatarFallback>
                                    <User className="h-16 w-16" />
                                </AvatarFallback>
                            </Avatar>
                             <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/png, image/jpeg"
                                onChange={handleImageChange}
                            />
                            <Button 
                                size="icon" 
                                className="absolute bottom-2 right-2 rounded-full"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="h-4 w-4" />
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">Upload a profile picture or logo</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="owner-name">Owner Name</Label>
                        <Input 
                            id="owner-name" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="business-name">Business Name (Optional)</Label>
                        <Input 
                            id="business-name" 
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
                            placeholder="Enter your business name"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <Label htmlFor="bio">Bio / Pitch</Label>
                        <Textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell everyone a little about your business, your mission, and the products you offer..."
                            className="min-h-[100px]"
                        />
                        <p className="text-xs text-muted-foreground">This will be displayed on your public seller profile.</p>
                    </div>
                    
                    <Button onClick={handleContinue} className="w-full">
                        Continue
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
