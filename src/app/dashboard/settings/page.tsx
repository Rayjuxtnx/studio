
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { User, Moon, Sun, MonitorSmartphone, CreditCard, Phone, MapPin, Mail, Smartphone as SmartphoneIcon, Banknote, Fingerprint, LifeBuoy, MessageSquare, Wallet, Camera, FileUp, Library, SignalZero, CheckCircle, Clock, FileImage, Trash2, Eye, Building2, Globe, Shield, Briefcase, Image as ImageIcon, LayoutDashboard, Package, HandCoins, Heart, Undo2, AreaChart, Medal, Users as UsersIcon, Megaphone, Link as LinkIcon, ShoppingBag, Settings as SettingsIcon, Home, ChevronRight, Calendar, Share2, QrCode, Download, Tablet, Laptop, Smartphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { africanCountries } from '@/lib/countries';
import { Skeleton } from '@/components/ui/skeleton';
import { useDataSaver } from '@/hooks/use-data-saver';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FormDescription } from '@/components/ui/form';
import { useIsMobile, useDisplayMode } from '@/hooks/use-mobile';
import Link from 'next/link';
import type { UserRole } from '@/lib/types';
import { currencies } from '@/lib/currencies';
import { mvpLanguages } from '@/lib/languages';
import QRCode from 'qrcode.react';


export default function SettingsPage() {
    // --- ALL HOOKS CALLED UNCONDITIONALLY AT THE TOP ---
    const { user, updateUser, checkUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();
    const [displayMode, setDisplayMode] = useDisplayMode();
    const { isDataSaver, setIsDataSaver } = useDataSaver();
    const isMobile = useIsMobile();

    const [name, setName] = React.useState('');
    const [bio, setBio] = React.useState('');
    const [businessName, setBusinessName] = React.useState('');
    const [location, setLocation] = React.useState('');
    const [contactEmail, setContactEmail] = React.useState('');
    const [website, setWebsite] = React.useState('');
    const [instructions, setInstructions] = React.useState('');
    const [imagePreview, setImagePreview] = React.useState<string | null>(null);
    const [bannerPreview, setBannerPreview] = React.useState<string | null>(null);
    const [mobileNumber, setMobileNumber] = React.useState('');

    const [isEditingCard, setIsEditingCard] = React.useState(false);
    const [cardNumber, setCardNumber] = React.useState('');
    const [cardExpiry, setCardExpiry] = React.useState('');
    const [cardCvc, setCardCvc] = React.useState('');

    const [sellerMobileNumber, setSellerMobileNumber] = React.useState('');
    const [sellerPaypalEmail, setSellerPaypalEmail] = React.useState('');
    const [sellerBankName, setSellerBankName] = React.useState('');
    const [sellerBankAccountNumber, setSellerBankAccountNumber] = React.useState('');

    const [idType, setIdType] = React.useState('');
    const [idNumber, setIdNumber] = React.useState('');
    const [idDocumentPreview, setIdDocumentPreview] = React.useState<string | null>(null);

    const [businessKycName, setBusinessKycName] = React.useState('');
    const [businessLocation, setBusinessLocation] = React.useState('');
    const [businessDetails, setBusinessDetails] = React.useState('');

    const [catalogImages, setCatalogImages] = React.useState<string[]>([]);
    
    const [language, setLanguage] = React.useState('English');
    const [currency, setCurrency] = React.useState('KES');
    
    const profileUrl = typeof window !== 'undefined' ? `${window.location.origin}/seller/${user?.id}` : '';

    const profileFileInputRef = React.useRef<HTMLInputElement>(null);
    const bannerFileInputRef = React.useRef<HTMLInputElement>(null);
    const idFileInputRef = React.useRef<HTMLInputElement>(null);
    const catalogFileInputRef = React.useRef<HTMLInputElement>(null);
    const qrCodeRef = React.useRef<HTMLDivElement>(null);


    // --- LOGIC & EFFECTS ---
    const handleNavigate = (href: string) => {
        router.push(href);
    }
    
    React.useEffect(() => {
        if (user) {
            checkUser();
            setName(user.name);
            setBio(user.bio || '');
            setBusinessName(user.businessName || '');
            setLocation(user.location || '');
            setContactEmail(user.contactEmail || '');
            setWebsite(user.website || '');
            setImagePreview(user.image || null);
            setBannerPreview(user.profileBanner || null);
            setMobileNumber(user.mobileNumber || '');
            setCatalogImages(user.businessCatalog || []);
            setLanguage(user.language || 'English');
            setCurrency(user.currency || 'KES');

            if (user.card?.number) {
                setCardNumber(user.card.number);
                setCardExpiry(user.card.expiry);
                setCardCvc(user.card.cvc);
                setIsEditingCard(false);
            } else {
                setIsEditingCard(true);
            }

            if (user.sellerPayout) {
                setSellerMobileNumber(user.sellerPayout.mobileMoneyNumber || '');
                setSellerPaypalEmail(user.sellerPayout.paypalEmail || '');
                setSellerBankName(user.sellerPayout.bankName || '');
                setSellerBankAccountNumber(user.sellerPayout.bankAccountNumber || '');
            }

            if (user.kyc) {
                setIdType(user.kyc.idType || '');
                setIdNumber(user.kyc.idNumber || '');
                setIdDocumentPreview(user.kyc.documentUrl || null);
                setBusinessKycName(user.kyc.businessName || '');
                setBusinessLocation(user.kyc.businessLocation || '');
                setBusinessDetails(user.kyc.businessDetails || '');
            }
             try {
                const savedInstructions = localStorage.getItem('deliveryInstructions');
                if (savedInstructions) {
                    setInstructions(savedInstructions);
                }
            } catch (error) {
                // Silently fail on localStorage access error
            }
        } else {
             router.replace('/login');
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    // --- HANDLER FUNCTIONS ---
    const handleProfileImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                setImagePreview(dataUrl);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleBannerImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                setBannerPreview(dataUrl);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleIdDocumentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setIdDocumentPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleCatalogImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files) {
            const currentCount = catalogImages.length;
            const newFiles = Array.from(files).slice(0, 5 - currentCount);

            if(newFiles.length === 0) {
                toast({ title: "Upload limit reached", description: "You can upload a maximum of 5 images.", variant: "destructive" });
                return;
            }

            newFiles.forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setCatalogImages(prev => [...prev, reader.result as string].slice(0, 5));
                };
                reader.readAsDataURL(file);
            })
        }
    };
    
    const removeCatalogImage = (index: number) => {
        setCatalogImages(prev => prev.filter((_, i) => i !== index));
    };
    
    const handleSaveCatalog = () => {
        updateUser({ businessCatalog: catalogImages });
        toast({
            title: 'Success!',
            description: 'Your business catalog has been updated.',
        });
    };

    const handleSavePersonalInfo = () => {
        updateUser({ bio, businessName, contactEmail, website, location, image: imagePreview, profileBanner: bannerPreview });
        toast({
            title: 'Success!',
            description: 'Your public profile has been updated.',
        });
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

    const handleSubmitKyc = () => {
        if (!idType || !idNumber || !idDocumentPreview) {
            toast({ title: "Incomplete Information", description: "Please select an ID type, enter an ID number, and upload a document.", variant: "destructive"});
            return;
        }
        updateUser({
            kyc: {
                ...user?.kyc,
                idType: idType as any,
                idNumber: idNumber,
                documentUrl: idDocumentPreview,
                status: 'pending'
            }
        });
        toast({ title: "Submitted for Verification", description: "Your identity information has been submitted for review." });
    };

    const handleSubmitBusinessKyc = () => {
        if (!businessKycName || !businessLocation) {
            toast({ title: "Incomplete Information", description: "Business Name and Location are required.", variant: "destructive" });
            return;
        }
        updateUser({
            kyc: {
                ...user?.kyc,
                businessName: businessKycName,
                businessLocation,
                businessDetails,
                businessStatus: 'pending',
            }
        });
        toast({ title: "Business Details Submitted", description: "Your business information has been submitted for review." });
    };

    const handleLanguageChange = (newLanguage: string) => {
        setLanguage(newLanguage);
        if (user) {
          updateUser({ language: newLanguage });
          toast({ title: "Language Updated", description: `Your default language is now ${newLanguage}.` });
        }
    }
    
    const handleCurrencyChange = (newCurrency: string) => {
        setCurrency(newCurrency);
        if (user) {
          updateUser({ currency: newCurrency });
          toast({ title: "Currency Updated", description: `Your default currency is now ${newCurrency}.` });
        }
    }

    const handleCopyUrl = () => {
        navigator.clipboard.writeText(profileUrl);
        toast({ title: "Link Copied!", description: "Your profile URL is on your clipboard." });
    };

    const handleDownloadQrCode = () => {
        const qrCodeCanvas = qrCodeRef.current?.querySelector('canvas');
        if (qrCodeCanvas) {
            const dataUrl = qrCodeCanvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `${user?.name?.split(' ').join('_') || 'profile'}_qrcode.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const isKycSubmitted = user?.kyc?.status && user.kyc.status !== 'unverified';
    const isKycFormComplete = idType && idNumber && idDocumentPreview;
    
    const isBusinessKycSubmitted = user?.kyc?.businessStatus && user.kyc.businessStatus !== 'unverified';
    const isBusinessKycFormComplete = businessKycName && businessLocation;
    const isSeller = user?.role === 'seller';
    
    // --- JSX RENDER LOGIC ---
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
    
    // Mobile View
    if (isMobile) {
        const accountMenuItems = [
            { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/virtualpay', label: 'VirtualPay', icon: Wallet },
            { href: '/dashboard/orders', label: 'My Orders', icon: Package },
            { href: '/dashboard/loans', label: 'My Loans', icon: HandCoins },
            { href: '/dashboard/bookings', label: 'My Bookings', icon: Calendar },
            { href: '/dashboard/requests/post', label: 'Post a Request', icon: Megaphone },
            { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
            { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
            { href: '/dashboard/returns', label: 'Returns', icon: Undo2 },
            { href: '/dashboard/spending', label: 'Spending', icon: AreaChart },
            { href: '/dashboard/rewards', label: 'Rewards', icon: Medal },
        ];
        
        const programMenuItems = [
          { href: '/dashboard/seller', label: 'Seller Hub', icon: ShoppingBag, role: 'seller' },
          { href: '/dashboard/alliances', label: 'My Alliances', icon: UsersIcon, role: 'seller' },
          { href: '/dashboard/affiliate', label: 'Affiliate Program', icon: LinkIcon, role: 'affiliate' },
          { href: '/dashboard/shylock', label: 'Lending Program', icon: HandCoins, role: 'shylock' },
        ].filter(link => link.role === user?.role);

        const generalMenuItems = [
            { href: '/', label: 'Back to Home', icon: Home },
        ]

        const MenuCard = ({ items, title }: { items: { href: string, label: string, icon: React.ElementType }[], title: string }) => (
             <Card>
                <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <div className="flex flex-col">
                        {items.map((item, index) => (
                            <button key={item.href} onClick={() => handleNavigate(item.href)} className="flex items-center justify-between p-4 w-full text-left hover:bg-muted">
                                <div className="flex items-center gap-4">
                                    <item.icon className="h-5 w-5 text-muted-foreground" />
                                    <span className="font-medium">{item.label}</span>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );

        return (
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                     <Avatar className="h-16 w-16">
                        <AvatarImage src={user?.image || ''} alt={user?.name} />
                        <AvatarFallback><User className="h-8 w-8" /></AvatarFallback>
                    </Avatar>
                    <div>
                        <h1 className="text-2xl font-bold font-headline">{user?.name}</h1>
                        <p className="text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                </div>

                <MenuCard items={accountMenuItems} title="My Account" />
                
                {programMenuItems.length > 0 && (
                     <MenuCard items={programMenuItems} title="Programs" />
                )}

                <MenuCard items={generalMenuItems} title="General" />

                <Card>
                    <CardHeader><CardTitle>Display Theme</CardTitle></CardHeader>
                    <CardContent>
                        <RadioGroup value={theme} onValueChange={setTheme} className="space-y-1">
                               <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="light" id="light-mobile" />
                                    <Label htmlFor="light-mobile" className="flex items-center gap-3 p-2 rounded-md cursor-pointer flex-1">
                                        <Sun className="h-4 w-4" />
                                        <span>Light</span>
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="dark" id="dark-mobile" />
                                    <Label htmlFor="dark-mobile" className="flex items-center gap-3 p-2 rounded-md cursor-pointer flex-1">
                                        <Moon className="h-4 w-4" />
                                        <span>Dark</span>
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="system" id="system-mobile" />
                                    <Label htmlFor="system-mobile" className="flex items-center gap-3 p-2 rounded-md cursor-pointer flex-1">
                                        <MonitorSmartphone className="h-4 w-4" />
                                        <span>System</span>
                                    </Label>
                                </div>
                        </RadioGroup>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Desktop View
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">My Profile & Settings</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-8">
                    {/* Public Profile */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> Public Profile</CardTitle>
                            <CardDescription>This information will be visible on your public seller/provider page.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Profile Banner</Label>
                                <div className="aspect-video w-full rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center relative bg-muted/20">
                                    {bannerPreview ? (
                                        <Image src={bannerPreview} alt="Banner Preview" fill className="object-cover rounded-md" />
                                    ) : (
                                        <div className="text-center text-muted-foreground">
                                            <ImageIcon className="h-10 w-10 mx-auto" />
                                            <p className="text-sm mt-2">No banner uploaded</p>
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        ref={bannerFileInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg, image/webp"
                                        onChange={handleBannerImageChange}
                                    />
                                    <Button size="sm" variant="secondary" className="absolute bottom-4 right-4" onClick={() => bannerFileInputRef.current?.click()}>
                                        <FileUp className="mr-2 h-4 w-4" />
                                        Upload Banner
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">Recommended size: 1200x400 pixels.</p>
                            </div>
                            <div className="flex items-start gap-6">
                                <div className="relative">
                                    <Avatar className="h-24 w-24">
                                        <AvatarImage src={imagePreview || ''} alt={name} />
                                        <AvatarFallback>
                                            <User className="h-12 w-12" />
                                        </AvatarFallback>
                                    </Avatar>
                                     <input
                                        type="file"
                                        ref={profileFileInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg"
                                        onChange={handleProfileImageChange}
                                    />
                                    <Button 
                                        size="icon" 
                                        className="absolute bottom-0 right-0 rounded-full h-8 w-8"
                                        onClick={() => profileFileInputRef.current?.click()}
                                    >
                                        <Camera className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="space-y-2 flex-1">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Owner Name</Label>
                                        <Input 
                                            id="name" 
                                            value={name}
                                            disabled
                                        />
                                    </div>
                                    <p className="text-xs capitalize bg-muted px-2 py-1 rounded-full w-fit">{user.role}</p>
                                </div>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="businessName">Business Name</Label>
                                <Input 
                                    id="businessName" 
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder="e.g., Juma's Fine Crafts"
                                    disabled={!!user.businessName}
                                />
                                {!!user.businessName && <p className="text-xs text-muted-foreground">Business name cannot be changed.</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <Input 
                                    id="location" 
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    placeholder="e.g., Nairobi, Kenya"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bio">Bio / Pitch</Label>
                                <Textarea
                                    id="bio"
                                    placeholder="Tell everyone a little about your business, your mission, and the products you offer..."
                                    className="min-h-[100px]"
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">This will be displayed on your public profile.</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="contactEmail">Contact Email</Label>
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <Input id="contactEmail" type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} placeholder="public-contact@example.com"/>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="website">Website / Social Media</Label>
                                     <div className="flex items-center gap-2">
                                        <Globe className="h-4 w-4 text-muted-foreground" />
                                        <Input id="website" value={website} onChange={e => setWebsite(e.target.value)} placeholder="https://"/>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                           <Button onClick={handleSavePersonalInfo}>Save Public Profile</Button>
                        </CardFooter>
                    </Card>

                    {/* Business Catalog */}
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5" /> Business Catalog</CardTitle>
                            <CardDescription>Showcase your best work. Upload up to 5 images for your public profile.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {catalogImages.map((src, index) => (
                                    <div key={index} className="relative aspect-square group">
                                        <Image src={src} alt={`Catalog image ${index + 1}`} fill className="object-cover rounded-md border" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <Button variant="destructive" size="icon" onClick={() => removeCatalogImage(index)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {catalogImages.length < 5 && (
                                     <button
                                        onClick={() => catalogFileInputRef.current?.click()}
                                        className="aspect-square w-full rounded-md border-2 border-dashed border-muted-foreground/50 flex flex-col items-center justify-center bg-muted/20 hover:bg-muted/50 transition-colors text-muted-foreground"
                                    >
                                        <FileUp className="h-8 w-8" />
                                        <span className="text-xs mt-2">Add Image</span>
                                    </button>
                                )}
                            </div>
                            <input
                                type="file"
                                ref={catalogFileInputRef}
                                className="hidden"
                                accept="image/png, image/jpeg, image/webp"
                                multiple
                                onChange={handleCatalogImageChange}
                            />
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleSaveCatalog}>Save Catalog</Button>
                        </CardFooter>
                    </Card>
                    
                    {/* Account Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Account Information</CardTitle>
                            <CardDescription>This information is private and for your reference only.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>User ID</Label>
                                <Input value={user.id} readOnly disabled />
                            </div>
                             <div className="space-y-2">
                                <Label>Login Email</Label>
                                <Input value={user.email} readOnly disabled />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Identity Verification (KYC) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Library className="h-5 w-5" /> Identity Verification (KYC)</CardTitle>
                            <CardDescription>Verify your identity to increase trust and unlock more features.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {user.kyc?.status === 'verified' && (
                                <Alert variant="default" className="border-green-500 bg-green-50 text-green-800">
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                    <AlertTitle>You are Verified!</AlertTitle>
                                    <AlertDescription>
                                        Your identity has been successfully verified. You now have a verified badge on your profile.
                                    </AlertDescription>
                                </Alert>
                            )}
                                {user.kyc?.status === 'pending' && (
                                <Alert variant="default" className="border-blue-500 bg-blue-50 text-blue-800">
                                    <Clock className="h-4 w-4 text-blue-500" />
                                    <AlertTitle>Pending Review</AlertTitle>
                                    <AlertDescription>
                                        Your submission is currently under review by our team. This usually takes 1-2 business days.
                                    </AlertDescription>
                                </Alert>
                            )}
                            <fieldset disabled={isKycSubmitted} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="idType">ID Type</Label>
                                        <Select name="idType" required value={idType} onValueChange={setIdType} disabled={isKycSubmitted}>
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
                                        <Input id="idNumber" placeholder="Enter your ID number" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} disabled={isKycSubmitted} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Upload ID Document</Label>
                                    <input
                                        type="file"
                                        ref={idFileInputRef}
                                        className="hidden"
                                        accept="image/png, image/jpeg"
                                        onChange={handleIdDocumentChange}
                                        disabled={isKycSubmitted}
                                    />
                                    {idDocumentPreview ? (
                                        <div className="relative w-full aspect-video rounded-md border p-2">
                                            <Image src={idDocumentPreview} alt="ID Document Preview" fill className="object-contain rounded-md" />
                                            <Button 
                                                variant="destructive" 
                                                size="icon" 
                                                className="absolute top-2 right-2 h-7 w-7"
                                                onClick={() => setIdDocumentPreview(null)}
                                                disabled={isKycSubmitted}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button 
                                            variant="outline" 
                                            className="w-full justify-start gap-2" 
                                            onClick={() => idFileInputRef.current?.click()}
                                            disabled={isKycSubmitted}
                                        >
                                            <FileUp className="h-4 w-4" />
                                            <span>Select Document to Upload</span>
                                        </Button>
                                    )}
                                    <p className="text-xs text-muted-foreground">This helps us keep the community safe. Your data is encrypted and secure.</p>
                                </div>
                                <Button onClick={handleSubmitKyc} disabled={isKycSubmitted || !isKycFormComplete}>
                                    Submit for Verification
                                </Button>
                            </fieldset>
                        </CardContent>
                    </Card>

                    {isSeller && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5" /> Business Verification</CardTitle>
                            <CardDescription>Provide your business details for added trust and seller benefits.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {user.kyc?.businessStatus === 'verified' && (
                                <Alert variant="default" className="border-green-500 bg-green-50 text-green-800">
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                    <AlertTitle>Business Verified!</AlertTitle>
                                    <AlertDescription>Your business details have been successfully verified.</AlertDescription>
                                </Alert>
                            )}
                            {user.kyc?.businessStatus === 'pending' && (
                                <Alert variant="default" className="border-blue-500 bg-blue-50 text-blue-800">
                                    <Clock className="h-4 w-4 text-blue-500" />
                                    <AlertTitle>Pending Business Review</AlertTitle>
                                    <AlertDescription>Your business details are under review.</AlertDescription>
                                </Alert>
                            )}
                            <fieldset disabled={isBusinessKycSubmitted} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="businessNameField">Business Name</Label>
                                    <Input id="businessNameField" placeholder="e.g., Juma's Fine Crafts" value={businessKycName} onChange={(e) => setBusinessKycName(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="businessLocation">Business Location / Address</Label>
                                    <Input id="businessLocation" placeholder="e.g., 123 Biashara St, Nairobi" value={businessLocation} onChange={(e) => setBusinessLocation(e.target.value)} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="businessDetails">Relevant Business Details (Optional)</Label>
                                    <Textarea id="businessDetails" placeholder="e.g., Business Registration No: BN-123456, or links to your business social media pages." value={businessDetails} onChange={(e) => setBusinessDetails(e.target.value)} />
                                </div>
                                <Button onClick={handleSubmitBusinessKyc} disabled={isBusinessKycSubmitted || !isBusinessKycFormComplete}>
                                    Submit Business Details
                                </Button>
                            </fieldset>
                        </CardContent>
                    </Card>
                    )}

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
                        </CardContent>
                         <CardFooter>
                            <Button onClick={handleSaveInstructions}>Save Instructions</Button>
                        </CardFooter>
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
                                            <SmartphoneIcon className="h-4 w-4 mr-2" />
                                            Mobile Money
                                        </TabsTrigger>
                                        <TabsTrigger value="paypal">
                                            <svg role="img" viewBox="0 0 24 24" className="h-4 w-4 mr-2 fill-current"><path d="M7.418 16.46H4.63c-.3 0-.54.24-.54.54v.63c0 .3.24.54.54.54h2.443c.24 0 .433-.133.52-.327L9.63 4.84H7.38c-.3 0-.54.24-.54.54v10.54c0 .3.24.54.54.54h2.24l-1.9-10.197zM20.187 8.167c-.327-.9-.9-1.553-1.747-1.947-1.04-.48-2.227-.48-3.32-.48H12.9c-.3 0-.54.24-.54.54l.7 4.54c0 .3.24.54.54.54h.54c.3 0 .54-.24.54-.54l-.42-2.907c.867.047 1.527.32 1.947.88.42.56.513 1.347.28 2.227l-1.12 4.147c-.107.4-.4.653-.787.653h-.04l-2.426-.013c-.3 0-.54.24-.54.54v.633c0 .3.24.54.54.54h2.44c1.233 0 2.327-.68 2.76-1.84l1.12-4.147c.213-.8.14-1.68-.22-2.387zm-4.62-3.32h2.227c.3 0 .54-.24-.54-.54V3.68c0-.3-.24-.54-.54-.54h-2.227c-.3 0-.54.24-.54.54v.627c0 .3.24.54.54.54z"></path></svg>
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
                            </CardContent>
                             <CardFooter>
                               <Button onClick={handleSavePayoutInfo}>Save Payout Info</Button>
                            </CardFooter>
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
                                Chat with Support
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-1 space-y-8">
                    {/* Share Profile */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Share2 className="h-5 w-5" /> Share Your Profile</CardTitle>
                            <CardDescription>Easily share your profile with a link or QR code.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div ref={qrCodeRef} className="p-4 bg-muted rounded-lg flex justify-center">
                                <QRCode value={profileUrl} size={160} bgColor="hsl(var(--muted))" fgColor="hsl(var(--foreground))" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="profile-url">Your Profile Link</Label>
                                <div className="flex items-center gap-2">
                                    <Input id="profile-url" readOnly value={profileUrl} />
                                    <Button size="icon" variant="outline" onClick={handleCopyUrl}><LinkIcon className="h-4 w-4" /></Button>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" className="w-full" onClick={handleDownloadQrCode}>
                                <Download className="mr-2 h-4 w-4" /> Download QR Code
                            </Button>
                        </CardFooter>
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
                                        <SmartphoneIcon className="h-4 w-4 mr-2" />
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

                    {/* App Settings */}
                    <Card>
                        <CardHeader>
                             <CardTitle>App Settings</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                           <div className="space-y-2">
                                <Label>Display Mode</Label>
                                <RadioGroup value={displayMode} onValueChange={(v) => setDisplayMode(v as any)} className="grid grid-cols-3 gap-2">
                                    <Label htmlFor="auto-mode" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                        <RadioGroupItem value="auto" id="auto-mode" className="sr-only" />
                                        <Tablet className="mb-2 h-6 w-6" />
                                        Auto
                                    </Label>
                                    <Label htmlFor="desktop-mode" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                        <RadioGroupItem value="desktop" id="desktop-mode" className="sr-only" />
                                        <Laptop className="mb-2 h-6 w-6" />
                                        Desktop
                                    </Label>
                                     <Label htmlFor="mobile-mode" className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                        <RadioGroupItem value="mobile" id="mobile-mode" className="sr-only" />
                                        <Smartphone className="mb-2 h-6 w-6" />
                                        Mobile
                                    </Label>
                                </RadioGroup>
                                <FormDescription>Force a specific layout for testing.</FormDescription>
                           </div>
                           <div className="flex items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <Label className="text-base" htmlFor="data-saver-switch">Lite Mode</Label>
                                    <p className="text-sm text-muted-foreground">Disables loading of all images.</p>
                                </div>
                                <Switch id="data-saver-switch" checked={isDataSaver} onCheckedChange={setIsDataSaver} />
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
                            <RadioGroup value={theme} onValueChange={setTheme} className="grid grid-cols-3 gap-2">
                                <div>
                                    <Label htmlFor="light" className="cursor-pointer">
                                        <RadioGroupItem value="light" id="light" className="sr-only" />
                                        <div className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                            <Sun className="mb-3 h-6 w-6" />
                                            Light
                                        </div>
                                    </Label>
                                </div>
                                 <div>
                                    <Label htmlFor="dark" className="cursor-pointer">
                                        <RadioGroupItem value="dark" id="dark" className="sr-only" />
                                        <div className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                            <Moon className="mb-3 h-6 w-6" />
                                            Dark
                                        </div>
                                    </Label>
                                </div>
                                 <div>
                                    <Label htmlFor="system" className="cursor-pointer">
                                        <RadioGroupItem value="system" id="system" className="sr-only" />
                                        <div className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                            <MonitorSmartphone className="mb-3 h-6 w-6" />
                                            System
                                        </div>
                                    </Label>
                                </div>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Regional Settings</CardTitle>
                            <CardDescription>Manage your language and currency preferences.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="language">Language</Label>
                                <Select value={language} onValueChange={handleLanguageChange}>
                                <SelectTrigger id="language">
                                    <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {mvpLanguages.map((lang) => (
                                            <SelectItem key={lang.name} value={lang.name}>
                                                {lang.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select value={currency} onValueChange={handleCurrencyChange}>
                                <SelectTrigger id="currency">
                                    <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent>
                                    {currencies.map((region) => (
                                    <SelectGroup key={region.name}>
                                        <SelectLabel>{region.name}</SelectLabel>
                                        {region.currencies.map((c) => (
                                        <SelectItem key={`${c.code}-${c.country}`} value={c.code}>
                                            {c.code} - {c.name}
                                        </SelectItem>
                                        ))}
                                    </SelectGroup>
                                    ))}
                                </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
