
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { Trash2, User, Moon, Sun, MonitorSmartphone, CreditCard, Phone, MapPin, Mail, ShieldAlert, Smartphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const africanCountries = [
    { value: 'dz', name: 'Algeria' },
    { value: 'ao', name: 'Angola' },
    { value: 'bj', name: 'Benin' },
    { value: 'bw', name: 'Botswana' },
    { value: 'bf', name: 'Burkina Faso' },
    { value: 'bi', name: 'Burundi' },
    { value: 'cv', name: 'Cabo Verde' },
    { value: 'cm', name: 'Cameroon' },
    { value: 'cf', name: 'Central African Republic' },
    { value: 'td', name: 'Chad' },
    { value: 'km', name: 'Comoros' },
    { value: 'cg', name: 'Congo (Brazzaville)' },
    { value: 'cd', name: 'Congo (DRC)' },
    { value: 'ci', name: 'Côte d\'Ivoire' },
    { value: 'dj', name: 'Djibouti' },
    { value: 'eg', name: 'Egypt' },
    { value: 'gq', name: 'Equatorial Guinea' },
    { value: 'er', name: 'Eritrea' },
    { value: 'sz', name: 'Eswatini' },
    { value: 'et', name: 'Ethiopia' },
    { value: 'ga', name: 'Gabon' },
    { value: 'gm', name: 'Gambia' },
    { value: 'gh', name: 'Ghana' },
    { value: 'gn', name: 'Guinea' },
    { value: 'gw', name: 'Guinea-Bissau' },
    { value: 'ke', name: 'Kenya' },
    { value: 'ls', name: 'Lesotho' },
    { value: 'lr', name: 'Liberia' },
    { value: 'ly', name: 'Libya' },
    { value: 'mg', name: 'Madagascar' },
    { value: 'mw', name: 'Malawi' },
    { value: 'ml', name: 'Mali' },
    { value: 'mr', name: 'Mauritania' },
    { value: 'mu', name: 'Mauritius' },
    { value: 'ma', name: 'Morocco' },
    { value: 'mz', name: 'Mozambique' },
    { value: 'na', name: 'Namibia' },
    { value: 'ne', name: 'Niger' },
    { value: 'ng', name: 'Nigeria' },
    { value: 'rw', name: 'Rwanda' },
    { value: 'st', name: 'Sao Tome and Principe' },
    { value: 'sn', name: 'Senegal' },
    { value: 'sc', name: 'Seychelles' },
    { value: 'sl', name: 'Sierra Leone' },
    { value: 'so', name: 'Somalia' },
    { value: 'za', name: 'South Africa' },
    { value: 'ss', name: 'South Sudan' },
    { value: 'sd', name: 'Sudan' },
    { value: 'tz', name: 'Tanzania' },
    { value: 'tg', name: 'Togo' },
    { value: 'tn', name: 'Tunisia' },
    { value: 'ug', name: 'Uganda' },
    { value: 'zm', name: 'Zambia' },
    { value: 'zw', name: 'Zimbabwe' },
];

export default function SettingsPage() {
    const { user, updateUser } = useAuth();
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

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">Account Settings</h1>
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
                                        <Input id="email" type="email" placeholder="user@example.com" disabled value={user ? 'user@example.com' : ''} />
                                    </div>
                                    <p className="text-xs text-muted-foreground pl-6">Email cannot be changed.</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <Input id="phone" type="tel" placeholder="+254 712 345 678" />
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
                </div>

                <div className="lg:col-span-1 space-y-8">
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
                             <Button variant="destructive" className="w-full">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Account
                             </Button>
                             <p className="text-xs text-muted-foreground mt-2 text-center">This action is permanent and cannot be undone.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
