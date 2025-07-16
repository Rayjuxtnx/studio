
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { Trash2, User, Moon, Sun, MonitorSmartphone, CreditCard, Phone, MapPin, Mail, ShieldAlert, Smartphone, Banknote, Fingerprint, LifeBuoy, MessageSquare, Wallet, Camera, FileUp, Library, SignalZero } from 'lucide-react';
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
import { useDataSaver } from '@/hooks/use-data-saver';
import { Switch } from '@/components/ui/switch';

export default function SettingsPage() {
    const { user, updateUser, deleteCurrentUser } = useAuth();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();
    const { isDataSaver, setIsDataSaver } = useDataSaver();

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
    const [sellerPaypalEmail, setSellerPaypalEmail] = React.useState('');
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
                setSellerPaypalEmail(user.sellerPayout.paypalEmail || '');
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
                ...user?.sellerPayout,
                mobileMoneyNumber: sellerMobileNumber,
                paypalEmail: sellerPaypalEmail,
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
        deleteCurrentUser();
        toast({
            title: 'Account Deleted',
            description: 'Your account has been successfully deleted.',
            variant: 'destructive',
        });
    };

    if (!user) {
        return (
            <div className="space-y-8">
                <h1 className="text-3xl font-bold font-headline">My Profile & Settings</h1>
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
        );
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
                                <div className="relative">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage src={imagePreview || ''} alt={user?.name} />
                                        <AvatarFallback>
                                            <User className="h-12 w-12" />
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
                                        className="absolute bottom-0 right-0 rounded-full h-8 w-8"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Camera className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    <p className="font-semibold text-lg">{user.name}</p>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                    <p className="text-xs capitalize bg-muted px-2 py-1 rounded-full w-fit">{user.role}</p>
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

                     {/* Identity Verification (KYC) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Library className="h-5 w-5" /> Identity Verification (KYC)</CardTitle>
                            <CardDescription>Verify your identity to increase trust and unlock more features.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 <div className="space-y-2">
                                    <Label htmlFor="idType">ID Type</Label>
                                    <Select name="idType" required>
                                        <SelectTrigger id="idType">
                                            <SelectValue placeholder="Select ID Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="national_id">National ID</SelectItem>
                                            <SelectItem value="passport">Passport</SelectItem>
                                            <SelectItem value="drivers_license">Driver's License</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="idNumber">ID Number</Label>
                                    <Input id="idNumber" placeholder="Enter your ID number" />
                                </div>
                            </div>
                             <div className="space-y-2">
                                <Label>Upload ID Document</Label>
                                <Button variant="outline" className="w-full justify-start gap-2">
                                    <FileUp className="h-4 w-4" />
                                    <span>Upload Document (Coming Soon)</span>
                                </Button>
                                <p className="text-xs text-muted-foreground">This helps us keep the community safe. Your data is encrypted and secure.</p>
                            </div>
                             <Button onClick={() => toast({title: "Coming Soon!", description: "KYC verification will be implemented soon."})}>Submit for Verification</Button>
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
                                    <TabsList className="grid w-full grid-cols-3">
                                        <TabsTrigger value="mobile_money">
                                            <Smartphone className="h-4 w-4 mr-2" />
                                            Mobile Money
                                        </TabsTrigger>
                                        <TabsTrigger value="paypal">
                                            <svg role="img" viewBox="0 0 24 24" className="h-4 w-4 mr-2 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
                                            PayPal
                                        </TabsTrigger>
                                        <TabsTrigger value="bank">
                                            <CreditCard className="h-4 w-4 mr-2" />
                                            Bank Account
                                        </TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="mobile_money" className="mt-4">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="seller-mobile-number">M-Pesa / Mobile Money Number</Label>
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
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="paypal" className="mt-4">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="seller-paypal-email">PayPal Email</Label>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                                    <Input 
                                                        id="seller-paypal-email" 
                                                        type="email" 
                                                        placeholder="you@example.com"
                                                        value={sellerPaypalEmail}
                                                        onChange={(e) => setSellerPaypalEmail(e.target.value)}
                                                    />
                                                </div>
                                            </div>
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

                    {/* Data Saver */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <SignalZero className="h-5 w-5" />
                                Data Saver
                            </CardTitle>
                            <CardDescription>Reduce data usage on slower connections.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="flex items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                <Label className="text-base" htmlFor="data-saver-switch">Lite Mode</Label>
                                <p className="text-sm text-muted-foreground">
                                    Disables loading of all images to save data.
                                </p>
                                </div>
                                <Switch
                                    id="data-saver-switch"
                                    checked={isDataSaver}
                                    onCheckedChange={setIsDataSaver}
                                />
                            </div>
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
                                        </AlertDialogDescription>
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
    );
}

    