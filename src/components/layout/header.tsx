
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, ShoppingCart, User, Bell, Truck, Search, Globe, ChevronDown, Flame, Briefcase, Home, Building, PenTool, Gem, Check, Megaphone } from 'lucide-react';
import { Logo } from '@/components/shared/logo';
import { useCart } from '@/hooks/use-cart';
import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { currencies } from '@/lib/currencies';
import { mvpLanguages } from '@/lib/languages';


const mockNotifications = [
  {
    title: "Your order has shipped!",
    description: "Order #ORD-001 is on its way.",
    icon: Truck,
  },
  {
    title: "Price drop alert!",
    description: "An item in your wishlist is on sale.",
    icon: Gem,
  }
];

function NavMenu({ isMobile = false }) {
    const { toast } = useToast();
    const handleComingSoon = (feature: string) => (e: React.MouseEvent) => {
        e.preventDefault();
        toast({
        title: 'Coming Soon!',
        description: `${feature} is under construction and will be available soon.`,
        });
    };

    const menuButtonClass = isMobile 
        ? "text-lg font-medium text-foreground hover:text-primary p-2 rounded-md hover:bg-muted w-full justify-start"
        : "font-medium text-muted-foreground transition-colors hover:text-primary flex items-center gap-1";

    const dropdownItemClass = "flex gap-2 items-center";
    
    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className={cn(menuButtonClass, isMobile && "text-left")}>
                        Shop <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuItem asChild>
                        <Link href="/#marketplace" className={dropdownItemClass}>
                            <ShoppingCart /> Browse All Products
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                         <Link href="#" className={dropdownItemClass}>
                            <Flame /> Hot Deals
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className={menuButtonClass}>
                        Services <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuItem asChild>
                        <Link href="/services" className={dropdownItemClass}>
                            <Briefcase /> Browse All Services
                        </Link>
                    </DropdownMenuItem>
                     <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href="/services" className={dropdownItemClass}>
                            <Home /> Home & Repair
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/services" className={dropdownItemClass}>
                            <PenTool /> Professional Services
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className={menuButtonClass}>
                        Opportunities <ChevronDown className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                    <DropdownMenuItem asChild>
                        <Link href="/requests" className={dropdownItemClass}>
                            <Megaphone /> Public Requests
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/#jobs" onClick={handleComingSoon('Jobs & Freelancing')} className={dropdownItemClass}>
                            <Briefcase /> Jobs & Gigs
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/#property" onClick={handleComingSoon('Property Rentals')} className={dropdownItemClass}>
                            <Building /> Property Rentals
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

             <Link href="/dashboard/virtualpay" className={menuButtonClass}>
                Wallet
            </Link>

            <Link href="/blog" className={menuButtonClass}>
                Blog
            </Link>
        </>
    );
}

export function Header() {
  const { items } = useCart();
  const { user, isLoggedIn, logout, updateUser } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const { toast } = useToast();

  const [language, setLanguage] = useState(user?.language || 'English');
  const [currency, setCurrency] = useState(user?.currency || 'KES');

  useEffect(() => {
    setIsMounted(true);
    if (user) {
        setLanguage(user.language || 'English');
        setCurrency(user.currency || 'KES');
    }
  }, [user]);

  useEffect(() => {
    try {
      const suggestionShown = localStorage.getItem('languageSuggestionShown');
      if (!suggestionShown) {
        const userLang = navigator.language.split('-')[0]; // Get 'sw' from 'sw-KE'
        
        if (userLang === 'sw') {
          toast({
            title: "Karibu! Badilisha Lugha?",
            description: "Je, ungependa kutumia tovuti hii kwa Kiswahili?",
            action: <Button variant="secondary" size="sm" onClick={() => handleLanguageChange('Swahili')}>Kubali</Button>,
          });
        }
        
        localStorage.setItem('languageSuggestionShown', 'true');
      }
    } catch (error) {
        // Silently fail on localStorage access error
    }
  }, []);
  
  const cartItemCount = isMounted ? items.reduce((total, item) => total + item.quantity, 0) : 0;
  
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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card">
      <div className="container mx-auto px-4 flex h-16 items-center gap-4">
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu />
                <span className="sr-only">Open Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full max-w-[300px] sm:max-w-sm">
              <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
              <div className="p-4">
                <Link href="/"><Logo /></Link>
              </div>
              <nav className="mt-4 flex flex-col gap-1 p-4">
                <NavMenu isMobile={true} />
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/">
            <Logo />
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-1 text-sm font-medium flex-1">
          <NavMenu />
        </div>

        <div className="flex flex-1 items-center justify-end gap-2">
            <div className="w-full max-w-xs hidden lg:block">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search products, services..." className="pl-10 h-9" />
                </div>
            </div>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="hidden sm:inline-flex">
                        <Globe className="h-5 w-5" />
                        <span className="sr-only">Language & Currency</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Language</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={language} onValueChange={handleLanguageChange}>
                        {mvpLanguages.map((lang) => (
                            <DropdownMenuRadioItem key={lang.name} value={lang.name}>
                                {lang.name}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                     <DropdownMenuSeparator />
                     <DropdownMenuLabel>Currency</DropdownMenuLabel>
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger>{currency}</DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            <DropdownMenuRadioGroup value={currency} onValueChange={handleCurrencyChange}>
                                {currencies.map((region) => (
                                <DropdownMenuGroup key={region.name}>
                                    <DropdownMenuLabel>{region.name}</DropdownMenuLabel>
                                    {region.currencies.map((c) => (
                                    <DropdownMenuRadioItem key={`${c.code}-${c.country}`} value={c.code}>
                                        {c.code} ({c.name})
                                    </DropdownMenuRadioItem>
                                    ))}
                                    {currencies.indexOf(region) < currencies.length - 1 && <DropdownMenuSeparator />}
                                </DropdownMenuGroup>
                                ))}
                            </DropdownMenuRadioGroup>
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                </DropdownMenuContent>
            </DropdownMenu>

            <Popover>
                <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {isMounted && mockNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    )}
                    <span className="sr-only">Notifications</span>
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="end">
                <div className="grid gap-4">
                    <div className="space-y-2">
                    <h4 className="font-medium leading-none">Notifications</h4>
                    <p className="text-sm text-muted-foreground">
                        You have {mockNotifications.length} unread messages.
                    </p>
                    </div>
                    <Separator />
                    <div className="grid gap-2">
                    {mockNotifications.map((notification, index) => (
                        <div key={index} className="grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0">
                        <span className="flex h-2 w-2 translate-y-1.5 rounded-full bg-primary" />
                        <div className="grid gap-1">
                            <p className="text-sm font-medium">{notification.title}</p>
                            <p className="text-sm text-muted-foreground">{notification.description}</p>
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
                </PopoverContent>
            </Popover>

            <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {cartItemCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">
                    {cartItemCount}
                    </span>
                )}
                <span className="sr-only">Shopping Cart</span>
                </Button>
            </Link>
            
            {isMounted && isLoggedIn && user ? (
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                         <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={user.image} alt={user.name} />
                                <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild><Link href="/dashboard">Dashboard</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href="/dashboard/settings">Settings</Link></DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={logout}>Logout</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <div className="hidden sm:flex items-center gap-2">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/login">Login</Link>
                    </Button>
                    <Button size="sm" asChild>
                        <Link href="/signup">Sign Up</Link>
                    </Button>
                </div>
            )}
        </div>
      </div>
    </header>
  );
}
