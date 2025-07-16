
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { Trash2, User, Moon, Sun, MonitorSmartphone, CreditCard, Phone, MapPin, Mail, ShieldAlert, Smartphone, Banknote, Fingerprint, LifeBuoy, MessageSquare, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { africanCountries } from '@/lib/countries';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsPage() {
    const { user, updateUser, logout } = useAuth();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const [name, setName] = React.useState(user?.name || '');
    const [instructions, setInstructions] = React.useState('');
    const [imagePreview, setImagePreview] = React.useState<string | null>(null);
    const [mobileNumber, setMobileNumber] = React.useState('');

    // State for card form
    const [isEditingCard, setIsEditingCard] = React.useState(false);
    const [cardNumber, setCardNumber] = React.useState('');
    const [cardExpiry, setCardExpiry] = React.useState('');
    const [cardCvc, setCardCvc] = React.useState('');

    // State for seller payout form
    const [sellerMobileNumber, setSellerMobileNumber] = React.useState('');
    const [sellerBankName, setSellerBankName] = React.useState('');
    const [sellerBankAccountNumber, setSellerBankAccountNumber] = React.useState('');


    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (user) {
            setName(user.name);
            setImagePreview(user.image || null);
            setMobileNumber(user.mobileNumber || '');
            
            if (user.card?.number) {
                setCardNumber(user.card.number);
                setCardExpiry(user.card.expiry);
                setCardCvc(user.card.cvc);
                setIsEditingCard(false);
            } else {
                setIsEditingCard(true); // No card saved, so show form
            }

            if (user.sellerPayout) {
                setSellerMobileNumber(user.sellerPayout.mobileMoneyNumber || '');
                setSellerBankName(user.sellerPayout.bankName || '');
                setSellerBankAccountNumber(user.sellerPayout.bankAccountNumber || '');
            }
        }
        try {
            const savedInstructions = localStorage.getItem('deliveryInstructions');
            if (savedInstructions) {
                setInstructions(savedInstructions);
            }
        } catch (error) {
            // Silently fail on localStorage access error
        }
    }, [user]);
    
    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                setImagePreview(dataUrl);
                updateUser({ image: dataUrl });
                toast({
                    title: 'Success!',
                    description: 'Your profile picture has been updated.',
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSavePersonalInfo = () => {
        if (name.trim()) {
            updateUser({ name });
            // TODO: Save other personal info like phone number and country
            toast({
                title: 'Success!',
                description: 'Your personal information has been updated.',
            });
        }
    };

    const handleSaveInstructions = () => {
        try {
            localStorage.setItem('deliveryInstructions', instructions);
            toast({
                title: 'Success!',
                description: 'Your delivery instructions have been saved.',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Could not save instructions.',
                variant: 'destructive',
            });
        }
    };
    
    const handleSaveMobileNumber = () => {
        updateUser({ mobileNumber });
        toast({
            title: 'Success!',
            description: 'Your mobile money number has been saved.',
        });
    };

    const handleSaveCard = () => {
        if (cardNumber && cardExpiry && cardCvc) {
             updateUser({
                card: {
                    number: cardNumber,
                    expiry: cardExpiry,
                    cvc: cardCvc,
                },
             });
             toast({
                title: 'Success!',
                description: 'Your card has been saved.',
             });
             setIsEditingCard(false);
        } else {
            toast({
                title: 'Error',
                description: 'Please fill in all card details.',
                variant: 'destructive',
            });
        }
    };
    
    const handleSavePayoutInfo = () => {
        updateUser({
            sellerPayout: {
                mobileMoneyNumber: sellerMobileNumber,
                bankName: sellerBankName,
                bankAccountNumber: sellerBankAccountNumber,
            }
        });
        toast({
            title: 'Success!',
            description: 'Your payout information has been updated.',
        });
    };

    const handleDeleteAccount = () => {
        toast({
            title: 'Account Deleted',
            description: 'Your account has been successfully deleted.',
            variant: 'destructive',
        });
        logout(true);
    };

    if (!user) {
        return (
            <div className="space-y-8">
                <Skeleton className="h-12 w-1/3" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                     <div className="lg:col-span-1 space-y-8">
                        <Skeleton className="h-64 w-full" />
                        <Skeleton className="h-48 w-full" />
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Profile & Settings</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-8">
                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Personal Information</CardTitle>
                            <CardDescription>Update your photo and personal details here.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-6">
                                <Avatar className="h-24 w-24">
                                    <AvatarImage src={imagePreview || ''} alt={user?.name} />
                                    <AvatarFallback>
                                        <User className="h-12 w-12" />
                                    </AvatarFallback>
                                </Avatar>
                                <div className="space-y-2">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg"
                                        onChange={handleImageChange}
                                    />
                                    <Button onClick={() => fileInputRef.current?.click()}>Change Photo</Button>
                                    <p className="text-xs text-muted-foreground">PNG or JPG. 1MB max.</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input 
                                        id="name" 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <Input id="email" type="email" placeholder="user@example.com" disabled value={user?.email || ''} />
                                    </div>
                                    <p className="text-xs text-muted-foreground pl-6">Email cannot be changed.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="userId">Unique ID</Label>
                                    <div className="flex items-center gap-2">
                                        <Fingerprint className="h-4 w-4 text-muted-foreground" />
                                        <Input id="userId" disabled value={user?.id || ''} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="country">Country</Label>
                                     <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <Select>
                                            <SelectTrigger id="country">
                                                <SelectValue placeholder="Select your country" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {africanCountries.map((country) => (
                                                    <SelectItem key={country.value} value={country.value}>
                                                        {country.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                            <Button onClick={handleSavePersonalInfo}>Save Personal Info</Button>
                        </CardContent>
                    </Card>

                    {/* Delivery Instructions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Delivery Instructions</CardTitle>
                            <CardDescription>Add notes for the delivery person.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea 
                                placeholder="e.g., Leave the package at the reception." 
                                value={instructions}
                                onChange={(e) => setInstructions(e.target.value)}
                            />
                            <Button onClick={handleSaveInstructions}>Save Instructions</Button>
                        </CardContent>
                    </Card>

                    {/* Seller Payout Settings */}
                    {user.role !== 'buyer' && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2"><Banknote className="h-5 w-5" /> Seller Payout Settings</CardTitle>
                                <CardDescription>How you want to receive payments for your sales. This is optional.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Tabs defaultValue="mobile_money">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="mobile_money">
                                            <Smartphone className="h-4 w-4 mr-2" />
                                            Mobile Money
                                        </TabsTrigger>
                                        <TabsTrigger value="bank">
                                            <CreditCard className="h-4 w-4 mr-2" />
                                            Bank Account
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="mobile_money" className="mt-4">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="seller-mobile-number">Payout Mobile Money Number</Label>
                                                <div className="flex items-center gap-2">
                                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                                    <Input 
                                                        id="seller-mobile-number" 
                                                        type="tel" 
                                                        placeholder="+254 712 345 678"
                                                        value={sellerMobileNumber}
                                                        onChange={(e) => setSellerMobileNumber(e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-muted-foreground">e.g., M-Pesa, MTN Mobile Money, Airtel Money.</p>
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="bank" className="mt-4">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="bank-name">Bank Name</Label>
                                                <Input id="bank-name" placeholder="Equity Bank" value={sellerBankName} onChange={(e) => setSellerBankName(e.target.value)} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="bank-account">Bank Account Number</Label>
                                                <Input id="bank-account" placeholder="0123456789" value={sellerBankAccountNumber} onChange={(e) => setSellerBankAccountNumber(e.target.value)} />
                                            </div>
                                        </div>
                                    </TabsContent>
                                </Tabs>
                                <Button onClick={handleSavePayoutInfo} className="mt-4">Save Payout Info</Button>
                            </CardContent>
                        </Card>
                    )}


                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><LifeBuoy className="h-5 w-5" /> Support</CardTitle>
                            <CardDescription>Need help? Reach out to our team.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="w-full" onClick={() => {
                                toast({
                                    title: 'Coming Soon!',
                                    description: 'Live chat with our support team will be available shortly.',
                                });
                            }}>
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Chat with Admin
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-8">
                     {/* VirtualPay Balance */}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Wallet className="h-5 w-5" /> VirtualPay Balance</CardTitle>
                             <CardDescription>Your Gateway to Shop ZA Africa.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">KES {(user.walletBalance || 0).toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground mt-1">Your available account balance.</p>
                        </CardContent>
                    </Card>

                    {/* Payment Methods */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Methods</CardTitle>
                            <CardDescription>Manage your saved payment methods for faster checkout.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs defaultValue="card">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="card">
                                        <CreditCard className="h-4 w-4 mr-2" />
                                        Card
                                    </TabsTrigger>
                                    <TabsTrigger value="mobile_money">
                                        <Smartphone className="h-4 w-4 mr-2" />
                                        Mobile Money
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value="card" className="mt-4">
                                     {isEditingCard || !user?.card?.number ? (
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="card-number">Card Number</Label>
                                                <Input id="card-number" placeholder="**** **** **** 1234" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="expiry">Expiry</Label>
                                                    <Input id="expiry" placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="cvc">CVC</Label>
                                                    <Input id="cvc" placeholder="123" value={cardCvc} onChange={(e) => setCardCvc(e.target.value)} />
                                                </div>
                                            </div>
                                            <Button className="w-full" onClick={handleSaveCard}>Save Card</Button>
                                        </div>
                                     ) : (
                                        <div className="flex items-center justify-between rounded-md border p-4">
                                            <div className="flex items-center gap-3">
                                                <CreditCard className="h-6 w-6" />
                                                <div>
                                                    <p className="font-medium">Card ending in {user.card.number.slice(-4)}</p>
                                                    <p className="text-sm text-muted-foreground">Expires {user.card.expiry}</p>
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="sm" onClick={() => setIsEditingCard(true)}>Edit</Button>
                                        </div>
                                     )}
                                </TabsContent>
                                <TabsContent value="mobile_money" className="mt-4">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="mobile-number">Mobile Money Number</Label>
                                             <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-muted-foreground" />
                                                <Input 
                                                    id="mobile-number" 
                                                    type="tel" 
                                                    placeholder="+254 712 345 678"
                                                    value={mobileNumber}
                                                    onChange={(e) => setMobileNumber(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                         <Button className="w-full" onClick={handleSaveMobileNumber}>Save Mobile Number</Button>
                                         <p className="text-xs text-muted-foreground text-center">e.g., M-Pesa, MTN Mobile Money, Airtel Money.</p>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>

                    {/* Theme */}
                     <Card>
                        <CardHeader>
                            <CardTitle>Display Theme</CardTitle>
                            <CardDescription>Select your preferred color scheme.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RadioGroup value={theme} onValueChange={setTheme} className="space-y-1">
                                <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                                    <RadioGroupItem value="light" id="light" />
                                    <Sun className="h-4 w-4" />
                                    <span>Light</span>
                                </Label>
                                <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                                    <RadioGroupItem value="dark" id="dark" />
                                    <Moon className="h-4 w-4" />
                                    <span>Dark</span>
                                </Label>
                                <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                                    <RadioGroupItem value="system" id="system" />
                                    <MonitorSmartphone className="h-4 w-4" />
                                    <span>System</span>
                                </Label>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                    
                    {/* Account Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive"><ShieldAlert className="h-5 w-5" /> Account Actions</CardTitle>
                            <CardDescription>Manage your account data and status.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                     <Button variant="destructive" className="w-full">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete Account
                                     </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete your
                                            account and remove your data from our servers.
                                        </Description>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleDeleteAccount}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                             <p className="text-xs text-muted-foreground mt-2 text-center">This action is permanent and cannot be undone.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
