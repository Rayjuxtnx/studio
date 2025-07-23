
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, Link as LinkIcon, Users, Percent, Clock, Star, Copy, ExternalLink, BarChart, Download, Image as ImageIcon, TrendingUp, Globe, Smartphone, Laptop, DownloadCloud, Award, QrCode, Share2, Crown, LifeBuoy, HelpCircle, Film, Gavel, LineChart, Eye, ShieldCheck, AlertCircle, Info, Send } from 'lucide-react';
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
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';

const chartConfig = {
  clicks: { label: "Clicks", color: "hsl(var(--primary))" },
};

const commissionStatusVariantMap: { [key: string]: 'default' | 'secondary' | 'outline' } = {
  Paid: 'default',
  Approved: 'secondary',
  Pending: 'outline',
};

export default function AffiliatePage() {
    const { user, updateUser } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    // State for real data
    const [referrals, setReferrals] = React.useState<any[]>([]);
    const [payouts, setPayouts] = React.useState<any[]>([]);
    const [topLinks, setTopLinks] = React.useState<any[]>([]);
    const [banners, setBanners] = React.useState<any[]>([]);
    const [weeklyClicks, setWeeklyClicks] = React.useState<any[]>([]);
    const [team, setTeam] = React.useState<any[]>([]);
    const [promoMethods, setPromoMethods] = React.useState('');

    const affiliateLink = `https://shopza.africa/ref/${user?.id || 'your-id'}`;
    const [productUrl, setProductUrl] = React.useState('');
    const [generatedLink, setGeneratedLink] = React.useState('');

    const [utmUrl, setUtmUrl] = React.useState(affiliateLink);
    const [utmSource, setUtmSource] = React.useState('');
    const [utmMedium, setUtmMedium] = React.useState('');
    const [utmCampaign, setUtmCampaign] = React.useState('');
    const [generatedUtmLink, setGeneratedUtmLink] = React.useState('');

    // --- Calculated Stats ---
    const totalEarnings = referrals.filter(r => r.status === 'Paid').reduce((sum, r) => sum + r.commission, 0);
    const pendingCommissions = referrals.filter(r => r.status !== 'Paid').reduce((sum, r) => sum + r.commission, 0);
    const totalReferrals = referrals.length;
    const totalClicks = weeklyClicks.reduce((sum, day) => sum + day.clicks, 0);
    const conversionRate = totalClicks > 0 ? (totalReferrals / totalClicks) * 100 : 0;
    const availableForPayout = payouts.filter(p => p.status === 'Completed').reduce((sum, p) => sum + p.amount, 0); // Simplified logic
    const affiliateStatus = user?.kyc?.affiliateStatus || 'unverified';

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
        if (affiliateStatus !== 'verified') {
            toast({
                title: 'Verification Required',
                description: 'Please verify your affiliate account to request payouts.',
                variant: 'destructive',
            });
            return;
        }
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

    const handleVerificationSubmit = () => {
        if (promoMethods.trim().length < 50) {
            toast({
                title: 'More Information Needed',
                description: 'Please describe your promotion methods in at least 50 characters.',
                variant: 'destructive',
            });
            return;
        }
        updateUser({ kyc: { ...user?.kyc, affiliateStatus: 'pending' } });
        toast({
            title: 'Verification Submitted!',
            description: 'Your affiliate application is under review. This may take 2-3 business days.',
        });
    };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">Affiliate Dashboard</h1>
        {affiliateStatus !== 'verified' && (
             <Alert variant={affiliateStatus === 'rejected' ? 'destructive' : 'default'}>
                {affiliateStatus === 'unverified' && <AlertCircle className="h-4 w-4" />}
                {affiliateStatus === 'pending' && <Info className="h-4 w-4" />}
                {affiliateStatus === 'rejected' && <AlertCircle className="h-4 w-4" />}
                <AlertTitle>
                    {affiliateStatus === 'unverified' && 'Your Affiliate Account is Unverified'}
                    {affiliateStatus === 'pending' && 'Your Application is Under Review'}
                    {affiliateStatus === 'rejected' && 'Your Application Was Not Approved'}
                </AlertTitle>
                <AlertDescription>
                    {affiliateStatus === 'unverified' && 'Please submit your profile for verification to unlock all features and payouts.'}
                    {affiliateStatus === 'pending' && 'We are currently reviewing your affiliate application. We will notify you once the process is complete.'}
                    {affiliateStatus === 'rejected' && 'Unfortunately, we could not approve your affiliate application at this time. Please contact support for more information.'}
                </AlertDescription>
            </Alert>
        )}
       <Tabs defaultValue="dashboard">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="tools">Links & Tools</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="team">My Team</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="space-y-6 pt-4">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES {totalEarnings.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Lifetime earnings</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Commissions</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES {pendingCommissions.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">From {referrals.filter(r => r.status !== 'Paid').length} referrals</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Clicks / Impressions</CardTitle>
                    <BarChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalClicks.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalReferrals}</div>
                    <p className="text-xs text-muted-foreground">All time conversions</p>
                </CardContent>
                </Card>
                <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                    <Percent className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{conversionRate.toFixed(2)}%</div>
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
                        <CardTitle className="font-headline">Weekly Clicks</CardTitle>
                        <CardDescription>Your traffic for the last 7 days.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         {weeklyClicks.length > 0 ? (
                            <ChartContainer config={chartConfig} className="h-40 w-full">
                                <RechartsBarChart data={weeklyClicks} accessibilityLayer>
                                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
                                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                                    <RechartsTooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                                    <Bar dataKey="clicks" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                                </RechartsBarChart>
                            </ChartContainer>
                        ) : (
                            <div className="h-40 flex items-center justify-center text-muted-foreground">No click data yet.</div>
                        )}
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                <CardTitle className="font-headline">Recent Commissions</CardTitle>
                <CardDescription>A log of your latest successful conversions.</CardDescription>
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
                    {referrals.length > 0 ? (
                        referrals.map((item) => (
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
        </TabsContent>
        <TabsContent value="tools" className="space-y-6 pt-4">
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
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Advanced Link Tools</CardTitle>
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
                    {banners.length > 0 ? banners.map((banner: any) => (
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
                    )) : (
                        <div className="col-span-full text-center py-10 text-muted-foreground">No marketing materials available yet.</div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="analytics" className="space-y-6 pt-4">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Performance Analytics</CardTitle>
                    <CardDescription>Track your traffic and conversion statistics.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-8 lg:grid-cols-2">
                    <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Traffic Source</h3>
                            <Table>
                                <TableBody>
                                    <TableRow><TableCell colSpan={2} className="h-24 text-center text-muted-foreground">No traffic source data.</TableCell></TableRow>
                                </TableBody>
                            </Table>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Device Breakdown</h3>
                            <Table>
                                <TableBody>
                                    <TableRow><TableCell colSpan={2} className="h-24 text-center text-muted-foreground">No device data.</TableCell></TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                     <div className="space-y-6">
                        <div>
                            <h3 className="font-semibold mb-2">Top Countries</h3>
                            <Table>
                                <TableBody>
                                    <TableRow><TableCell colSpan={2} className="h-24 text-center text-muted-foreground">No country data.</TableCell></TableRow>
                                </TableBody>
                            </Table>
                        </div>
                         <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                                <Star className="h-5 w-5 text-amber-400" />
                                Top Converting Links
                            </h3>
                            <div className="space-y-4">
                                {topLinks.length > 0 ? topLinks.map((link: any) => (
                                    <div key={link.product}>
                                        <p className="font-semibold text-sm truncate">{link.product}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {link.clicks} Clicks • {link.conversions} Conversions
                                        </p>
                                    </div>
                                )) : (
                                    <div className="text-center text-sm text-muted-foreground py-8">No link data yet.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                <CardTitle className="font-headline">All Commissions</CardTitle>
                <CardDescription>A complete log of your successful conversions and their status.</CardDescription>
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
                    {referrals.length > 0 ? (
                        referrals.map((item) => (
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
        </TabsContent>
        <TabsContent value="team" className="space-y-6 pt-4">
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
                            {team.length > 0 ? (
                                team.map((member) => (
                                <TableRow key={member.id}>
                                    <TableCell>{member.name}</TableCell>
                                    <TableCell><Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>{member.status}</Badge></TableCell>
                                    <TableCell className="text-right">KES {member.earnings.toLocaleString()}</TableCell>
                                </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">You haven't invited anyone yet.</TableCell>
                                </TableRow>
                            )}
                            </TableBody>
                        </Table>
                    </div>
                    <div className="space-y-4">
                        <Card className="bg-muted/50">
                            <CardHeader>
                                <CardTitle className="text-lg">Team Leaderboard</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {team.filter(m => m.status === 'Active').sort((a,b) => b.earnings - a.earnings).map((member, index) => (
                                    <div key={member.id} className="flex items-center gap-4">
                                        <div className="text-lg font-bold">{index + 1}</div>
                                        <p>{member.name}</p>
                                        <p className="ml-auto font-semibold">KES {member.earnings.toLocaleString()}</p>
                                    </div>
                                ))}
                                {team.length === 0 && (
                                    <p className="text-sm text-center text-muted-foreground py-4">Your team leaderboard will appear here.</p>
                                )}
                            </CardContent>
                        </Card>
                        <Button className="w-full">Invite New Member</Button>
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><Award className="h-5 w-5" /> Promotions & Campaigns</CardTitle>
                    <CardDescription>Boost your earnings by joining active campaigns.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="text-center text-muted-foreground py-10">No active campaigns right now. Check back soon!</div>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="payouts" className="space-y-6 pt-4">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Payouts</CardTitle>
                    <CardDescription>Manage your earnings and withdrawal history.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-6 md:grid-cols-2">
                        <div className="p-6 border rounded-lg space-y-4">
                            <p className="text-sm font-medium text-muted-foreground">Available for Payout</p>
                            <p className="text-3xl font-bold">KES {availableForPayout.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">Based on approved commissions.</p>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button disabled={availableForPayout <= 0 || affiliateStatus !== 'verified'}>Request Payout</Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle>Request Payout</DialogTitle>
                                        <DialogDescription>
                                            Your payout will be sent to your primary method within 3-5 business days.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <Label htmlFor="amount">Available to withdraw: KES {availableForPayout.toLocaleString()}</Label>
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
                                    {payouts.length > 0 ? (
                                        payouts.map((item) => (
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
                                        <TableRow>
                                            <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">No withdrawal history.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="verification" className="space-y-6 pt-4">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><ShieldCheck/> Affiliate Verification</CardTitle>
                    <CardDescription>Submit your profile for review to get a verified badge and enable payouts.</CardDescription>
                </CardHeader>
                <CardContent>
                    {affiliateStatus === 'verified' ? (
                         <Alert variant="default" className="border-green-500 bg-green-50 text-green-800">
                            <ShieldCheck className="h-4 w-4 text-green-500" />
                            <AlertTitle>You are Verified!</AlertTitle>
                            <AlertDescription>
                                Your affiliate account is verified. You have access to all features.
                            </AlertDescription>
                        </Alert>
                    ) : affiliateStatus === 'pending' ? (
                         <Alert variant="default" className="border-blue-500 bg-blue-50 text-blue-800">
                            <Info className="h-4 w-4 text-blue-500" />
                            <AlertTitle>Pending Review</AlertTitle>
                            <AlertDescription>
                                Your application is currently under review by our team. This usually takes 2-3 business days.
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="promo-methods">Promotion Methods</Label>
                                <Textarea
                                    id="promo-methods"
                                    placeholder="Briefly describe how you plan to promote Shop Za Africa. For example: 'I will promote products on my blog about African fashion, share links on my Twitter account with 10k followers, and run targeted Facebook ads.'"
                                    className="min-h-[120px]"
                                    value={promoMethods}
                                    onChange={(e) => setPromoMethods(e.target.value)}
                                />
                                <p className="text-xs text-muted-foreground">This helps us understand your marketing strategy and prevent fraud.</p>
                            </div>
                            <Button onClick={handleVerificationSubmit}>
                                <Send className="mr-2 h-4 w-4" />
                                Submit for Verification
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="support" className="space-y-6 pt-4">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Support & Resources</CardTitle>
                    <CardDescription>Find answers and get help to succeed as an affiliate.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="justify-start h-auto p-4 gap-3" asChild>
                        <Link href="/help#affiliate-faq">
                            <HelpCircle className="h-8 w-8 text-blue-500" />
                            <div>
                                <p className="font-semibold">Affiliate FAQ</p>
                                <p className="text-xs text-muted-foreground text-left">Find answers to common questions.</p>
                            </div>
                        </Link>
                    </Button>
                    <Button variant="outline" className="justify-start h-auto p-4 gap-3" asChild>
                        <Link href="https://www.youtube.com/results?search_query=affiliate+marketing+for+beginners" target="_blank">
                            <Film className="h-8 w-8 text-purple-500" />
                            <div>
                                <p className="font-semibold">Video Tutorials</p>
                                <p className="text-xs text-muted-foreground text-left">Watch guides on how to get started.</p>
                            </div>
                        </Link>
                    </Button>
                    <Button variant="outline" className="justify-start h-auto p-4 gap-3" onClick={() => router.push('/dashboard/messages')}>
                        <LifeBuoy className="h-8 w-8 text-green-500" />
                        <div>
                            <p className="font-semibold">Contact Manager</p>
                            <p className="text-xs text-muted-foreground text-left">Get direct help from our team.</p>
                        </div>
                    </Button>
                    <Button variant="outline" className="justify-start h-auto p-4 gap-3" asChild>
                        <Link href="/terms#promotion-rules">
                            <Gavel className="h-8 w-8 text-orange-500" />
                            <div>
                                <p className="font-semibold">Promotion Rules</p>
                                <p className="text-xs text-muted-foreground text-left">Understand our terms and ethics.</p>
                            </div>
                        </Link>
                    </Button>
                </CardContent>
            </Card>
         </TabsContent>
       </Tabs>
    </div>
  );

}
