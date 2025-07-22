
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, Link as LinkIcon, Users, Percent, Clock, Star, Copy, ExternalLink, BarChart, Download, Image as ImageIcon, TrendingUp, Globe, Smartphone, Laptop, DownloadCloud, Award, QrCode, Share2, Crown, LifeBuoy, HelpCircle, Film, Gavel } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Bar, BarChart as RechartsBarChart, XAxis, YAxis, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const mockReferrals = [
    { id: 'ref_1', date: '2024-08-01', commission: 150, status: 'Paid', product: 'Handwoven Kente Scarf' },
    { id: 'ref_2', date: '2024-08-03', commission: 250, status: 'Pending', product: 'Organic Coffee Beans' },
    { id: 'ref_3', date: '2024-08-05', commission: 50, status: 'Approved', product: 'Recycled Glass Beads' },
];

const mockPayouts = [
    { id: 'pay_1', date: '2024-07-25', amount: 1200, method: 'M-Pesa', status: 'Completed' },
];

const mockTopLinks = [
    { product: 'Handwoven Kente Scarf', clicks: 152, conversions: 12 },
    { product: 'Organic Coffee Beans', clicks: 98, conversions: 8 },
    { product: 'Leather Messenger Bag', clicks: 75, conversions: 4 },
];

const mockBanners = [
    { name: 'Square Banner (Social Media)', size: '1080x1080px', url: 'https://placehold.co/1080x1080.png', 'data-ai-hint': 'promotional banner' },
    { name: 'Vertical Banner (Stories)', size: '1080x1920px', url: 'https://placehold.co/1080x1920.png', 'data-ai-hint': 'promotional story' },
    { name: 'Horizontal Banner (Website)', size: '1200x628px', url: 'https://placehold.co/1200x628.png', 'data-ai-hint': 'website banner' },
];

const mockWeeklyClicks = [
  { day: 'Mon', clicks: 45 },
  { day: 'Tue', clicks: 62 },
  { day: 'Wed', clicks: 58 },
  { day: 'Thu', clicks: 71 },
  { day: 'Fri', clicks: 85 },
  { day: 'Sat', clicks: 92 },
  { day: 'Sun', clicks: 78 },
];

const mockTeam = [
    { name: 'Chinedu Okoro', status: 'Active', earnings: 1250 },
    { name: 'Amina Diallo', status: 'Active', earnings: 980 },
    { name: 'Juma Mwangi', status: 'Invited', earnings: 0 },
];

const chartConfig = {
  clicks: { label: "Clicks", color: "hsl(var(--primary))" },
};

const commissionStatusVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Paid: 'default',
  Approved: 'secondary',
  Pending: 'outline',
};

export default function AffiliatePage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const affiliateLink = `https://shopza.africa/ref/${user?.id || 'your-id'}`;
    const [productUrl, setProductUrl] = React.useState('');
    const [generatedLink, setGeneratedLink] = React.useState('');

    const [utmUrl, setUtmUrl] = React.useState(affiliateLink);
    const [utmSource, setUtmSource] = React.useState('');
    const [utmMedium, setUtmMedium] = React.useState('');
    const [utmCampaign, setUtmCampaign] = React.useState('');
    const [generatedUtmLink, setGeneratedUtmLink] = React.useState('');

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied!', description: 'The link has been copied to your clipboard.' });
    };

    const handleGenerateLink = () => {
        if (!productUrl) {
            toast({ title: 'No URL', description: 'Please paste a product URL.', variant: 'destructive' });
            return;
        }
        try {
            const url = new URL(productUrl);
            const productId = url.pathname.split('/').pop();
            if (!productId) {
                throw new Error('Invalid URL');
            }
            const newLink = `https://shopza.africa/products/${productId}?ref=${user?.id || 'your-id'}`;
            setGeneratedLink(newLink);
        } catch (error) {
            toast({ title: 'Invalid URL', description: 'Please enter a valid Shop Za Africa product URL.', variant: 'destructive' });
        }
    }
    
    const handleRequestPayout = () => {
        toast({
            title: "Payout Requested",
            description: "Your request has been submitted for processing."
        })
    }

    const handleGenerateUtmLink = () => {
        if (!utmUrl) {
            toast({ title: "Base URL required", variant: 'destructive' });
            return;
        }
        const url = new URL(utmUrl);
        if (utmSource) url.searchParams.set('utm_source', utmSource);
        if (utmMedium) url.searchParams.set('utm_medium', utmMedium);
        if (utmCampaign) url.searchParams.set('utm_campaign', utmCampaign);
        setGeneratedUtmLink(url.toString());
    }
    
    const shareOnSocials = (platform: 'whatsapp' | 'twitter' | 'facebook') => {
        const text = encodeURIComponent(`Check out this amazing platform! ${affiliateLink}`);
        let url = '';
        switch(platform) {
            case 'whatsapp':
                url = `https://wa.me/?text=${text}`;
                break;
            case 'twitter':
                url = `https://twitter.com/intent/tweet?text=${text}`;
                break;
            case 'facebook':
                url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(affiliateLink)}`;
                break;
        }
        window.open(url, '_blank');
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Affiliate Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 150.00</div>
            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Commissions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">KES 300.00</div>
            <p className="text-xs text-muted-foreground">From 2 referrals</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clicks / Impressions</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">358</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">All time conversions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.84%</div>
            <p className="text-xs text-muted-foreground">Clicks to conversions</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Your Main Referral Link</CardTitle>
            <CardDescription>Share this link to earn commission on any sale.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Input readOnly value={affiliateLink} />
              <Button variant="outline" size="icon" onClick={() => handleCopy(affiliateLink)}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Generate Product Link</CardTitle>
            <CardDescription>Create a referral link for a specific product.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="product-url">Product URL</Label>
              <div className="flex items-center space-x-2">
                <Input 
                    id="product-url" 
                    placeholder="https://shopza.africa/products/..."
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                />
                <Button onClick={handleGenerateLink}>Generate</Button>
              </div>
              {generatedLink && (
                 <div className="flex items-center space-x-2 pt-2">
                    <Input readOnly value={generatedLink} className="bg-muted" />
                    <Button variant="outline" size="icon" onClick={() => handleCopy(generatedLink)}>
                        <Copy className="h-4 w-4" />
                    </Button>
                 </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="font-headline">Affiliate Tools</CardTitle>
          <CardDescription>Advanced tools to track and optimize your campaigns.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="utm">
            <TabsList>
              <TabsTrigger value="utm">UTM Builder</TabsTrigger>
              <TabsTrigger value="qr">QR Code</TabsTrigger>
              <TabsTrigger value="social">Social Sharing</TabsTrigger>
            </TabsList>
            <TabsContent value="utm" className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2 lg:col-span-2">
                  <Label htmlFor="utm-url">Base URL</Label>
                  <Input id="utm-url" value={utmUrl} onChange={(e) => setUtmUrl(e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="utm-source">Source</Label>
                  <Input id="utm-source" placeholder="e.g., facebook" value={utmSource} onChange={(e) => setUtmSource(e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="utm-medium">Medium</Label>
                  <Input id="utm-medium" placeholder="e.g., social" value={utmMedium} onChange={(e) => setUtmMedium(e.target.value)} />
                </div>
                 <div className="space-y-2 lg:col-span-3">
                  <Label htmlFor="utm-campaign">Campaign Name</Label>
                  <Input id="utm-campaign" placeholder="e.g., summer_sale_2024" value={utmCampaign} onChange={(e) => setUtmCampaign(e.target.value)} />
                </div>
                <div className="flex items-end lg:col-span-1">
                    <Button onClick={handleGenerateUtmLink} className="w-full">Generate Link</Button>
                </div>
              </div>
              {generatedUtmLink && (
                 <div className="mt-4 space-y-2">
                    <Label>Your Campaign Link</Label>
                    <div className="flex items-center space-x-2">
                        <Input readOnly value={generatedUtmLink} className="bg-muted"/>
                        <Button variant="outline" size="icon" onClick={() => handleCopy(generatedUtmLink)}>
                            <Copy className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
              )}
            </TabsContent>
            <TabsContent value="qr" className="pt-4 text-center">
               <div className="inline-flex flex-col items-center gap-4 p-6 border rounded-lg">
                 <QrCode className="h-40 w-40" />
                 <p className="text-sm text-muted-foreground">Scan to visit your referral link</p>
                 <Button variant="secondary">
                    <DownloadCloud className="mr-2 h-4 w-4" />
                    Download QR Code
                 </Button>
               </div>
            </TabsContent>
             <TabsContent value="social" className="pt-4">
                <p className="text-sm text-muted-foreground mb-4">Quickly share your referral link on your favorite platforms.</p>
                <div className="flex flex-wrap gap-2">
                    <Button onClick={() => shareOnSocials('whatsapp')} className={cn("bg-green-500 hover:bg-green-600 text-white")}>
                       <Share2 className="mr-2 h-4 w-4" /> WhatsApp
                    </Button>
                     <Button onClick={() => shareOnSocials('facebook')} className={cn("bg-blue-600 hover:bg-blue-700 text-white")}>
                       <Share2 className="mr-2 h-4 w-4" /> Facebook
                    </Button>
                     <Button onClick={() => shareOnSocials('twitter')} className={cn("bg-sky-500 hover:bg-sky-600 text-white")}>
                       <Share2 className="mr-2 h-4 w-4" /> Twitter / X
                    </Button>
                </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Marketing Materials</CardTitle>
            <CardDescription>Download banners and images to use in your promotions.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {mockBanners.map((banner) => (
                <Card key={banner.name} className="overflow-hidden">
                     <div className="relative aspect-video bg-muted">
                       <Image src={banner.url} alt={banner.name} fill className="object-cover" data-ai-hint={banner['data-ai-hint']} />
                    </div>
                    <div className="p-4">
                        <h4 className="font-semibold">{banner.name}</h4>
                        <p className="text-sm text-muted-foreground">{banner.size}</p>
                        <Button variant="secondary" className="w-full mt-2">
                            <Download className="mr-2 h-4 w-4" />
                            Download
                        </Button>
                    </div>
                </Card>
            ))}
        </CardContent>
      </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Performance Analytics</CardTitle>
                <CardDescription>Track your traffic and conversion statistics.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-8 lg:grid-cols-2">
                <div>
                     <h3 className="font-semibold mb-2">Weekly Clicks</h3>
                     <ChartContainer config={chartConfig} className="h-64 w-full">
                        <RechartsBarChart data={mockWeeklyClicks} accessibilityLayer>
                            <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <RechartsTooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                            <Bar dataKey="clicks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                    </ChartContainer>
                </div>
                 <div className="space-y-6">
                    <div>
                        <h3 className="font-semibold mb-2">Traffic Source</h3>
                        <Table>
                            <TableBody>
                                <TableRow><TableCell>Social Media</TableCell><TableCell className="text-right font-medium">65%</TableCell></TableRow>
                                <TableRow><TableCell>Blog/Website</TableCell><TableCell className="text-right font-medium">25%</TableCell></TableRow>
                                <TableRow><TableCell>Direct</TableCell><TableCell className="text-right font-medium">10%</TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2">Device Breakdown</h3>
                         <Table>
                            <TableBody>
                                <TableRow><TableCell className="flex items-center gap-2"><Smartphone/>Mobile</TableCell><TableCell className="text-right font-medium">72%</TableCell></TableRow>
                                <TableRow><TableCell className="flex items-center gap-2"><Laptop/>Desktop</TableCell><TableCell className="text-right font-medium">28%</TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </div>
                     <div>
                        <h3 className="font-semibold mb-2">Top Countries</h3>
                         <Table>
                            <TableBody>
                                <TableRow><TableCell className="flex items-center gap-2"><Globe/>Kenya</TableCell><TableCell className="text-right font-medium">40%</TableCell></TableRow>
                                <TableRow><TableCell className="flex items-center gap-2"><Globe/>Nigeria</TableCell><TableCell className="text-right font-medium">30%</TableCell></TableRow>
                                <TableRow><TableCell className="flex items-center gap-2"><Globe/>South Africa</TableCell><TableCell className="text-right font-medium">15%</TableCell></TableRow>
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </CardContent>
        </Card>
      
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-2">
                <CardHeader>
                <CardTitle className="font-headline">Commissions & Referrals</CardTitle>
                <CardDescription>A log of your successful conversions and their status.</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Commission</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {mockReferrals.length > 0 ? (
                        mockReferrals.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.product}</TableCell>
                                <TableCell>{item.date}</TableCell>
                                <TableCell>KES {item.commission.toLocaleString()}</TableCell>
                                <TableCell>
                                    <Badge variant={commissionStatusVariantMap[item.status] || 'secondary'}>{item.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">
                            No referrals yet. Share your link to get started!
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>

            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <Star className="h-5 w-5 text-amber-400" />
                        Top Converting Links
                    </CardTitle>
                    <CardDescription>Your most effective product links.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {mockTopLinks.map(link => (
                            <div key={link.product}>
                                <p className="font-semibold text-sm truncate">{link.product}</p>
                                <p className="text-xs text-muted-foreground">
                                    {link.clicks} Clicks • {link.conversions} Conversions
                                </p>
                            </div>
                        ))}
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button variant="outline" className="w-full">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View All Link Stats
                    </Button>
                </CardFooter>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Payouts</CardTitle>
                <CardDescription>Manage your earnings and withdrawal history.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="p-6 border rounded-lg space-y-4">
                        <p className="text-sm font-medium text-muted-foreground">Available for Payout</p>
                        <p className="text-3xl font-bold">KES 50.00</p>
                        <p className="text-xs text-muted-foreground">Based on approved commissions.</p>
                         <Dialog>
                            <DialogTrigger asChild>
                                <Button>Request Payout</Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Request Payout</DialogTitle>
                                    <DialogDescription>
                                        Your payout will be sent to your primary method within 3-5 business days.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="py-4">
                                     <Label htmlFor="amount">Available to withdraw: KES 50.00</Label>
                                     <Input id="amount" type="number" placeholder="Enter amount..." />
                                </div>
                                <DialogFooter>
                                    <Button type="button" variant="secondary">Cancel</Button>
                                    <Button type="submit" onClick={handleRequestPayout}>Confirm Request</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <div className="p-6 border rounded-lg">
                        <h4 className="font-semibold mb-2">Withdrawal History</h4>
                        <Table>
                             <TableBody>
                                {mockPayouts.length > 0 ? (
                                    mockPayouts.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <p className="font-medium">KES {item.amount.toLocaleString()}</p>
                                            <p className="text-xs text-muted-foreground">{item.date} via {item.method}</p>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge>{item.status}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))) : (
                                    <p className="text-sm text-muted-foreground text-center py-4">No withdrawal history.</p>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </CardContent>
        </Card>
        
         <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Award className="h-5 w-5" /> Promotions & Campaigns</CardTitle>
                <CardDescription>Boost your earnings by joining active campaigns.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg flex items-center justify-between gap-4">
                    <div>
                        <Badge>Active</Badge>
                        <h4 className="font-semibold mt-1">Weekend Bonus: 1.5x Commission</h4>
                        <p className="text-sm text-muted-foreground">Earn 50% extra on all sales this weekend!</p>
                    </div>
                    <Button variant="secondary" disabled>Active</Button>
                </div>
                 <div className="p-4 border rounded-lg flex items-center justify-between gap-4">
                    <div>
                        <Badge variant="outline">Vendor Deal</Badge>
                        <h4 className="font-semibold mt-1">Adjoa Creations: 20% Off All Scarves</h4>
                        <p className="text-sm text-muted-foreground">Promote this special offer to your audience.</p>
                    </div>
                    <Button>Promote Deal</Button>
                </div>
                 <div className="p-4 border rounded-lg flex items-center justify-between gap-4">
                    <div>
                        <Badge variant="destructive">Invite Only</Badge>
                        <h4 className="font-semibold mt-1">Exclusive Product Launch: "Savannah" Bag</h4>
                        <p className="text-sm text-muted-foreground">High-ticket item with a 25% commission rate.</p>
                    </div>
                    <Button variant="outline">Apply to Promote</Button>
                </div>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><Users className="h-5 w-5" /> My Referral Team</CardTitle>
                <CardDescription>Invite other affiliates and earn from their sales.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                    <h4 className="font-semibold">Your Team Members</h4>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Earnings</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {mockTeam.map((member, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{member.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>{member.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">KES {member.earnings.toLocaleString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <div className="space-y-4">
                    <Card className="bg-muted/50">
                        <CardHeader>
                            <CardTitle className="text-lg">Team Leaderboard</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                             {mockTeam.filter(m => m.status === 'Active').sort((a,b) => b.earnings - a.earnings).map((member, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <span className="font-bold text-lg text-muted-foreground w-4">{index + 1}</span>
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm">{member.name}</p>
                                        <p className="text-xs text-primary font-semibold">KES {member.earnings.toLocaleString()}</p>
                                    </div>
                                    {index === 0 && <Crown className="h-5 w-5 text-amber-400" />}
                                </div>
                             ))}
                        </CardContent>
                    </Card>
                     <Button className="w-full">Invite New Member</Button>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Support & Resources</CardTitle>
                <CardDescription>Find answers and get help to succeed as an affiliate.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" className="justify-start h-auto p-4 gap-3">
                    <HelpCircle className="h-8 w-8 text-blue-500" />
                    <div>
                        <p className="font-semibold">Affiliate FAQ</p>
                        <p className="text-xs text-muted-foreground text-left">Find answers to common questions.</p>
                    </div>
                </Button>
                 <Button variant="outline" className="justify-start h-auto p-4 gap-3">
                    <Film className="h-8 w-8 text-purple-500" />
                    <div>
                        <p className="font-semibold">Video Tutorials</p>
                        <p className="text-xs text-muted-foreground text-left">Watch guides on how to get started.</p>
                    </div>
                </Button>
                 <Button variant="outline" className="justify-start h-auto p-4 gap-3">
                    <LifeBuoy className="h-8 w-8 text-green-500" />
                    <div>
                        <p className="font-semibold">Contact Manager</p>
                        <p className="text-xs text-muted-foreground text-left">Get direct help from our team.</p>
                    </div>
                </Button>
                 <Button variant="outline" className="justify-start h-auto p-4 gap-3">
                    <Gavel className="h-8 w-8 text-orange-500" />
                    <div>
                        <p className="font-semibold">Promotion Rules</p>
                        <p className="text-xs text-muted-foreground text-left">Understand our terms and ethics.</p>
                    </div>
                </Button>
            </CardContent>
        </Card>

    </div>
  );

}
