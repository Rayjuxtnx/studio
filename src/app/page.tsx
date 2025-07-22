
'use client';

import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/product-card';
import Link from 'next/link';
import { useProducts } from '@/hooks/use-products';
import * as React from 'react';
import type { Product, User } from '@/lib/types';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Briefcase, Gem, Truck, CreditCard, Shirt, Laptop, Carrot, Paintbrush, Home as HomeIcon, Hammer, HeartPulse, MapPin, Search, PenTool, Building2, Send, Wallet, ShoppingCart as ShoppingCartIcon, Repeat, Download, FileText, Globe, LayoutGrid, ShieldCheck, Newspaper, Megaphone, Calendar, Paperclip } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';
import { BlogPostCard } from '@/components/blog-post-card';
import { differenceInDays, parseISO } from 'date-fns';
import { useRequests } from '@/hooks/use-requests';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';

export default function Home() {
  const { products } = useProducts();
  const { toast } = useToast();
  const { addRequest } = useRequests();
  const { user } = useAuth();
  const router = useRouter();

  const [isClient, setIsClient] = React.useState(false);
  const [activeProducts, setActiveProducts] = React.useState<Product[]>([]);
  
  const [requestTitle, setRequestTitle] = React.useState('');
  const [requestDescription, setRequestDescription] = React.useState('');
  const [requestCategory, setRequestCategory] = React.useState('');
  const [requestLocation, setRequestLocation] = React.useState('');
  const [requestBudget, setRequestBudget] = React.useState('');
  const [requestTimeline, setRequestTimeline] = React.useState('');


  React.useEffect(() => {
    setIsClient(true);
    try {
        const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
        const frozenSellerIds = new Set(users.filter(u => u.status === 'frozen').map(u => u.id));
        const allActiveProducts = products.filter(p => p.status === 'Active' && !frozenSellerIds.has(p.sellerId));
        setActiveProducts(allActiveProducts);
    } catch (e) {
        // Fallback to showing all products if there's an error reading users
        setActiveProducts(products.filter(p => p.status === 'Active'));
    }
  }, [products]);

  // New logic to include a 'isNew' flag
  const productsWithNewFlag = activeProducts.map(product => ({
    ...product,
    isNew: product.createdAt && differenceInDays(new Date(), parseISO(product.createdAt)) <= 7,
  }));

  const topOnMarket = [...productsWithNewFlag]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);
    
  // Sort by creation date for new arrivals, newest first
  const newArrivals = [...productsWithNewFlag]
    .sort((a, b) => (a.createdAt && b.createdAt ? parseISO(b.createdAt).getTime() - parseISO(a.createdAt).getTime() : 0))
    .slice(0, 4);

  const artAndHome = productsWithNewFlag
    .filter(p => p.category === 'Art' || p.category === 'Home Decor')
    .slice(0, 4);

  const productCategories = [
    { name: 'Fashion', icon: Shirt },
    { name: 'Electronics', icon: Laptop },
    { name: 'Groceries', icon: Carrot },
    { name: 'Jewelry', icon: Gem },
    { name: 'Art', icon: Paintbrush },
    { name: 'Home Decor', icon: HomeIcon },
  ];
  
  const serviceCategories = [
    { name: 'Home Repair', icon: Hammer, description: 'Plumbers, electricians, handymen, and more.' },
    { name: 'Wellness', icon: HeartPulse, description: 'Salons, spas, fitness trainers, and therapists.' },
    { name: 'Professional', icon: Briefcase, description: 'Lawyers, accountants, and business consultants.' },
  ];

  const blogPosts = [
    {
      title: '5 Tips for Starting Your Online Business in Africa',
      description: 'A beginner\'s guide to navigating the e-commerce landscape and finding success.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'business planning',
      category: 'Business Tips',
      author: 'Juma Mwangi',
      date: 'Aug 5, 2024',
      href: '/blog/post-1'
    },
    {
      title: 'The Rise of Digital Payments: M-Pesa, VirtualPay, and Beyond',
      description: 'How mobile money is transforming commerce and what it means for you.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'mobile payment',
      category: 'Finance',
      author: 'Amina Diallo',
      date: 'Aug 2, 2024',
      href: '/blog/post-2'
    },
    {
      title: 'Spotlight: The Artisans Behind Our Handwoven Baskets',
      description: 'Meet the talented weavers from Kigali who are preserving tradition and empowering their community.',
      image: 'https://placehold.co/600x400.png',
      'data-ai-hint': 'artisan weaving basket',
      category: 'Community Stories',
      author: 'Shop Za Africa',
      date: 'Jul 28, 2024',
      href: '/blog/post-3'
    }
  ];

  if (!isClient) {
    // You can return a loading state or skeletons here if you prefer
    return null;
  }
  
  const handleComingSoon = (feature: string) => () => {
    toast({
        title: "Coming Soon!",
        description: `The ${feature} feature is currently under construction. Check back soon!`,
    });
  }

  const handlePostRequest = () => {
    if (!user) {
        toast({ title: "Login Required", description: "You must be logged in to post a request.", variant: "destructive"});
        router.push('/login');
        return;
    }
    if (!requestTitle || !requestDescription || !requestCategory || !requestLocation) {
        toast({ title: "Missing Information", description: "Please fill in Title, Description, Category, and Location to post a request.", variant: "destructive"});
        return;
    }

    addRequest({
        title: requestTitle,
        description: requestDescription,
        category: requestCategory as any,
        location: requestLocation,
        timeline: requestTimeline,
        budget: requestBudget ? parseFloat(requestBudget) : undefined,
    });
    
    toast({
        title: "Request Posted!",
        description: "Your request is now live on the public feed."
    });

    // Reset form and navigate to the requests page
    setRequestTitle('');
    setRequestDescription('');
    setRequestCategory('');
    setRequestLocation('');
    setRequestBudget('');
    setRequestTimeline('');
    router.push('/requests');
  };

  return (
    <>
      <section className="bg-card py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            Africa's Digital City for Everything
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Buy, Sell, Book, Work, and Pay – all in one place. Your gateway to African commerce, services, and opportunities.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/sell">
                <Gem className="mr-2 h-5 w-5" />
                Start Selling
              </Link>
            </Button>
            <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
               <Link href="/services">
                 <Truck className="mr-2 h-5 w-5" />
                 Browse Services
               </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
               <Link href="/dashboard/virtualpay">
                 <CreditCard className="mr-2 h-5 w-5" />
                 Top Up Wallet
               </Link>
            </Button>
          </div>
        </div>
      </section>

       <section id="shop-by-category" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {productCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Link href="#" key={category.name} className="group">
                  <Card className="text-center hover:bg-primary/5 hover:border-primary/20 transition-colors">
                    <CardContent className="p-6">
                      <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Icon className="h-8 w-8" />
                      </div>
                      <h3 className="font-headline font-semibold">{category.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
           <div className="text-center mt-12">
            <Button size="lg" variant="outline" asChild>
                <Link href="#">See All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="post-request" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Looking for something specific?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Post a public request and let sellers, service providers, and agents come to you.</p>
          </div>
          <Card className="p-6 max-w-4xl mx-auto shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="request-title">Request Title</Label>
                    <Input 
                        id="request-title" 
                        placeholder="e.g., A size 12 blue dress for a wedding" 
                        value={requestTitle}
                        onChange={(e) => setRequestTitle(e.target.value)}
                    />
                </div>
                 <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="request-description">Description</Label>
                    <Textarea 
                        id="request-description" 
                        placeholder="Provide more details, like color, material, specific features, or what problem you need solved..."
                        value={requestDescription}
                        onChange={(e) => setRequestDescription(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="request-category">Category</Label>
                    <Select value={requestCategory} onValueChange={setRequestCategory}>
                        <SelectTrigger id="request-category">
                            <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Product">Product</SelectItem>
                            <SelectItem value="Service">Service</SelectItem>
                            <SelectItem value="Accommodation">Accommodation</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="request-location">Location</Label>
                    <Input 
                        id="request-location" 
                        placeholder="e.g., Accra, Ghana" 
                        value={requestLocation}
                        onChange={(e) => setRequestLocation(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="request-timeline">Preferred Timeline</Label>
                    <Input 
                        id="request-timeline" 
                        placeholder="e.g., Within 1 week, ASAP" 
                        value={requestTimeline}
                        onChange={(e) => setRequestTimeline(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="request-budget">Budget (KES, Optional)</Label>
                    <Input 
                        id="request-budget" 
                        type="number" 
                        placeholder="e.g., 5000" 
                        value={requestBudget}
                        onChange={(e) => setRequestBudget(e.target.value)}
                    />
                </div>
                 <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="request-attachments">Attachments (Optional)</Label>
                    <Button variant="outline" className="w-full justify-start gap-2" asChild>
                        <div>
                            <Paperclip className="h-4 w-4" />
                            <span>Add Photos or Documents</span>
                            <input type="file" className="hidden" />
                        </div>
                    </Button>
                </div>
                <div className="md:col-span-2">
                     <Button size="lg" className="w-full" onClick={handlePostRequest}>
                        <Megaphone className="mr-2 h-5 w-5" />
                        Post Your Request
                    </Button>
                </div>
            </div>
          </Card>
        </div>
      </section>

      <section id="services" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Find &amp; Book Trusted Services</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Discover top-rated professionals for any task, from home repairs to business consulting.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {serviceCategories.map((category) => {
                const Icon = category.icon;
                return (
                    <Card key={category.name} className="flex flex-col text-center items-center">
                        <CardHeader>
                            <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                                <Icon className="h-8 w-8" />
                            </div>
                            <CardTitle className="font-headline">{category.name}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription>{category.description}</CardDescription>
                        </CardContent>
                        <CardFooter className="mt-auto">
                            <Button variant="secondary" asChild>
                                <Link href="/services">Browse {category.name}</Link>
                            </Button>
                        </CardFooter>
                    </Card>
                )
            })}
          </div>
           <div className="text-center">
                <Button size="lg" asChild>
                    <Link href="/sell/service">Become a Service Provider</Link>
                </Button>
            </div>
        </div>
      </section>

      <section id="property" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Find Your Next Space</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Discover homes, apartments, and offices for rent across the continent.</p>
          </div>
          <Card className="p-6 mb-12 max-w-4xl mx-auto shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input id="location" placeholder="e.g., Lagos, Nigeria" className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="property-type">Property Type</Label>
                <Select>
                  <SelectTrigger id="property-type">
                    <SelectValue placeholder="e.g., Apartment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">Apartment</SelectItem>
                    <SelectItem value="house">House</SelectItem>
                    <SelectItem value="office">Office</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button size="lg" className="w-full" onClick={handleComingSoon('Property Search')}>
                <Search className="mr-2 h-5 w-5" />
                Search
              </Button>
            </div>
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {[
              { title: 'Modern Apartment in Kilimani', location: 'Nairobi, Kenya', image: 'https://placehold.co/600x400.png', hint: 'modern apartment' },
              { title: 'Spacious Office in Accra', location: 'Accra, Ghana', image: 'https://placehold.co/600x400.png', hint: 'office space' },
              { title: 'Cozy Bungalow in Cape Town', location: 'Cape Town, SA', image: 'https://placehold.co/600x400.png', hint: 'cozy house' },
            ].map((prop, index) => (
              <Card key={index} className="overflow-hidden group">
                <div className="relative aspect-video">
                  <Image src={prop.image} alt={prop.title} fill className="object-cover group-hover:scale-105 transition-transform" data-ai-hint={prop.hint} />
                </div>
                <CardHeader>
                  <CardTitle className="font-headline text-lg">{prop.title}</CardTitle>
                  <CardDescription>{prop.location}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="font-bold text-lg">KES 120,000 /mo</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" onClick={handleComingSoon('Property Listings')}>
              List Your Property
            </Button>
          </div>
        </div>
      </section>

      <section id="jobs" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Find Your Next Opportunity</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Search for jobs, gigs, and projects from top companies and startups.</p>
          </div>
          <Card className="p-6 mb-12 max-w-4xl mx-auto shadow-lg">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="job-keyword">Job Title, Keyword, or Company</Label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input id="job-keyword" placeholder="e.g., Software Engineer" className="pl-10" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="job-location">Location</Label>
                 <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input id="job-location" placeholder="e.g., Kampala, Uganda" className="pl-10" />
                </div>
              </div>
              <Button size="lg" className="w-full" onClick={handleComingSoon('Job Search')}>
                <Search className="mr-2 h-5 w-5" />
                Find Job
              </Button>
            </div>
          </Card>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {[
              { title: 'Freelance &amp; Gigs', icon: PenTool, description: 'Find flexible projects and one-time tasks.'},
              { title: 'Full-Time Jobs', icon: Building2, description: 'Discover long-term career opportunities.'},
              { title: 'Remote Work', icon: Laptop, description: 'Work from anywhere with remote-friendly roles.'},
            ].map((category) => (
                <Card key={category.title} className="flex flex-col text-center items-center">
                    <CardHeader>
                        <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                            <category.icon className="h-8 w-8" />
                        </div>
                        <CardTitle className="font-headline">{category.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <CardDescription>{category.description}</CardDescription>
                    </CardContent>
                </Card>
            ))}
          </div>
           <div className="text-center flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" onClick={handleComingSoon('Finding Work')}>Find Work</Button>
              <Button size="lg" variant="secondary" onClick={handleComingSoon('Posting a Job')}>Post a Job</Button>
          </div>
        </div>
      </section>

      <section id="wallet" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Your Digital Wallet, Reimagined</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">A single, secure place to send money, pay for anything, and manage your finances across the continent.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <Send className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline">Send & Receive Money</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Instantly transfer funds to any user on the platform with just their virtual account number.</p>
              </CardContent>
            </Card>
             <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <ShoppingCartIcon className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline">Pay for Anything</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Use your wallet for seamless checkout on products, services, rent, and more.</p>
              </CardContent>
            </Card>
             <Card className="text-center">
              <CardHeader>
                <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit mb-4">
                  <Wallet className="h-8 w-8" />
                </div>
                <CardTitle className="font-headline">Manage Your Finances</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Easily top up your balance, withdraw funds, and track all your transactions in one place.</p>
              </CardContent>
            </Card>
          </div>
           <div className="text-center space-y-4">
                <Button size="lg" asChild>
                  <Link href="/dashboard/virtualpay">Explore VirtualPay</Link>
                </Button>
                 <p className="text-sm text-muted-foreground">Integrates with M-Pesa, PayPal, Cards, and more.</p>
            </div>
        </div>
      </section>

      <section id="marketplace" className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Top on The Market</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {topOnMarket.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
      
      <section id="new-arrivals" className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">New Arrivals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl font-bold text-center mb-10">Art &amp; Home Decor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {artAndHome.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
            <div className="text-center mb-12">
                <h2 className="font-headline text-3xl font-bold">Why Shop Za Africa is Your Digital City</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto mt-2">We're building a unified platform to simplify commerce, work, and life across the continent.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <Card className="border-0 bg-transparent shadow-none">
                    <CardHeader className="items-center text-center">
                        <div className="p-4 bg-primary/10 rounded-full w-fit">
                           <Globe className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="font-headline pt-2">Built for Africa</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground">
                        From local payment gateways to multi-lingual support, our platform is designed with the continent's needs at its core.
                    </CardContent>
                </Card>
                <Card className="border-0 bg-transparent shadow-none">
                    <CardHeader className="items-center text-center">
                        <div className="p-4 bg-primary/10 rounded-full w-fit">
                           <Repeat className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="font-headline pt-2">Borderless &amp; Cashless</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground">
                        Pay, get paid, and manage your finances in multiple currencies without the hassle of traditional banking.
                    </CardContent>
                </Card>
                 <Card className="border-0 bg-transparent shadow-none">
                    <CardHeader className="items-center text-center">
                        <div className="p-4 bg-primary/10 rounded-full w-fit">
                           <LayoutGrid className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="font-headline pt-2">One Platform, Every Need</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground">
                        Whether you're shopping, booking a plumber, or finding a job, do it all from a single, unified account.
                    </CardContent>
                </Card>
                <Card className="border-0 bg-transparent shadow-none">
                    <CardHeader className="items-center text-center">
                        <div className="p-4 bg-primary/10 rounded-full w-fit">
                           <ShieldCheck className="h-8 w-8 text-primary" />
                        </div>
                        <CardTitle className="font-headline pt-2">Safe &amp; Trusted</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center text-muted-foreground">
                        With user verification, secure payments, and community ratings, you can transact with confidence.
                    </CardContent>
                </Card>
            </div>
        </div>
      </section>

      <section id="blog" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-headline text-3xl font-bold">Insights & Stories</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">
              The latest news, tips, and inspiration from the Shop Za Africa community.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {blogPosts.map((post) => (
              <BlogPostCard key={post.title} post={post} />
            ))}
          </div>
          <div className="text-center">
            <Button size="lg" variant="outline" asChild>
              <Link href="/blog">Read More on Our Blog</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="cta-strip" className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
            <h2 className="font-headline text-3xl font-bold">Ready to Get Started?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2 mb-8">
              Join the community and unlock new opportunities today. Create an account to get started.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href="/sell">
                <Gem className="mr-2 h-5 w-5" />
                Start Selling Today
              </Link>
            </Button>
            <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
               <Link href="/services">
                 <Truck className="mr-2 h-5 w-5" />
                 Book a Service in Your City
               </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
               <Link href="/dashboard/virtualpay">
                 <CreditCard className="mr-2 h-5 w-5" />
                 Top Up & Start Shopping
               </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
