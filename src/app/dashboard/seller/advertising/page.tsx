
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle, Eye, LineChart, Megaphone, Star, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useProducts } from '@/hooks/use-products';
import { isAfter } from 'date-fns';

const subscriptionTiers = [
    {
        name: 'Bronze',
        price: '500',
        duration: '7 days',
        features: ['Product page placement'],
        icon: Star,
        color: 'text-orange-500',
        borderColor: 'border-orange-500/30'
    },
    {
        name: 'Silver',
        price: '1,000',
        duration: '14 days',
        features: ['Product page placement', 'Category page placement'],
        icon: Star,
        color: 'text-gray-400',
        borderColor: 'border-gray-400/30'
    },
    {
        name: 'Gold',
        price: '2,000',
        duration: '30 days',
        features: ['Product page placement', 'Category page placement', 'Homepage placement'],
        icon: Star,
        color: 'text-amber-500',
        borderColor: 'border-amber-500/30'
    },
    {
        name: 'Platinum',
        price: '3,000',
        duration: '30 days',
        features: ['All Gold features', 'Homepage top placement', 'Search result priority'],
        icon: Zap,
        color: 'text-purple-500',
        borderColor: 'border-purple-500/30'
    }
];

type Campaign = {
    id: string;
    productName: string;
    status: 'Active' | 'Expired' | 'Inactive';
    tier: string;
    expires: string;
    views: number;
    clicks: number;
}

// Simple hash function to generate a consistent number from a string (product ID)
const simpleHash = (str: string): number => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
};


export default function AdvertisingPage() {
    const { toast } = useToast();
    const { user, updateUser } = useAuth();
    const { products } = useProducts();
    const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);

    React.useEffect(() => {
        if (!user) return;

        const sellerProducts = products.filter(p => p.sellerId === user.id);
        const isSubscribed = user.adSubscriptionEndDate && isAfter(new Date(user.adSubscriptionEndDate), new Date());

        const generatedCampaigns = sellerProducts.map((product) => {
            const status = isSubscribed ? 'Active' : 'Expired';
            // Mock tier and expiry for display
            const tier = ['Bronze', 'Silver', 'Gold'][simpleHash(product.id) % 3] || 'Bronze';
            const expires = isSubscribed ? `${Math.floor(simpleHash(product.id) / 1000000) % 28 + 1} days remaining` : 'Expired';
            
             // Generate consistent views and clicks based on product ID
            const baseViews = simpleHash(product.id.substring(5)) % 15000;
            const baseClicks = Math.floor((simpleHash(product.name) % 50) / 100 * baseViews);
            
            return {
                id: `ad-${product.id}`,
                productName: product.name,
                status: status,
                tier: tier,
                expires: expires,
                views: baseViews,
                clicks: baseClicks,
            }
        });
        setCampaigns(generatedCampaigns);
    }, [user, products]);

    const handleChoosePlan = (planName: string) => {
        // In a real app, this would redirect to a checkout page.
        // For now, we'll simulate the subscription update.
        const subscriptionEndDate = new Date();
        subscriptionEndDate.setDate(subscriptionEndDate.getDate() + 30);
        
        updateUser({ adSubscriptionEndDate: subscriptionEndDate.toISOString() });

        toast({
            title: `${planName} Plan Activated!`,
            description: `Your ads are now running. You can manage them below.`
        });
    }

    const totalViews = campaigns.reduce((acc, c) => acc + c.views, 0);
    const totalClicks = campaigns.reduce((acc, c) => acc + c.clicks, 0);
    const ctr = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;
    
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
                    <Megaphone className="h-8 w-8" />
                    Advertising Hub
                </h1>
                <p className="text-muted-foreground">Promote your products and reach more customers.</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>Ad Performance</CardTitle>
                    <CardDescription>An overview of how your ads are performing.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-3">
                    <div className="p-6 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Total Ad Views</p>
                        <p className="text-3xl font-bold">{totalViews.toLocaleString()}</p>
                    </div>
                     <div className="p-6 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Total Clicks</p>
                        <p className="text-3xl font-bold">{totalClicks.toLocaleString()}</p>
                    </div>
                     <div className="p-6 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Click-Through Rate (CTR)</p>
                        <p className="text-3xl font-bold">{ctr.toFixed(2)}%</p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Choose Your Ad Package</CardTitle>
                    <CardDescription>Select a subscription tier to start promoting your products.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {subscriptionTiers.map(tier => (
                        <Card key={tier.name} className={`flex flex-col ${tier.borderColor}`}>
                            <CardHeader className="text-center">
                                <tier.icon className={`h-10 w-10 mx-auto ${tier.color}`} />
                                <CardTitle className={`font-headline ${tier.color}`}>{tier.name}</CardTitle>
                                <p><span className="text-3xl font-bold">KES {tier.price}</span> / {tier.duration}</p>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <ul className="space-y-2 text-sm">
                                    {tier.features.map(feature => (
                                        <li key={feature} className="flex items-start gap-2">
                                            <CheckCircle className="h-4 w-4 mt-0.5 text-green-500 flex-shrink-0" />
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" onClick={() => handleChoosePlan(tier.name)}>Choose Plan</Button>
                            </CardFooter>
                        </Card>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Ad Campaigns</CardTitle>
                    <CardDescription>Manage your active and past ad campaigns.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Tier</TableHead>
                                <TableHead>Time Left</TableHead>
                                <TableHead>Views</TableHead>
                                <TableHead>Clicks</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {campaigns.length > 0 ? (
                                campaigns.map(campaign => (
                                <TableRow key={campaign.id}>
                                    <TableCell className="font-medium">{campaign.productName}</TableCell>
                                    <TableCell>
                                        <Badge variant={campaign.status === 'Active' ? 'default' : 'secondary'}>{campaign.status}</Badge>
                                    </TableCell>
                                    <TableCell>{campaign.tier}</TableCell>
                                    <TableCell>{campaign.expires}</TableCell>
                                    <TableCell>{campaign.views.toLocaleString()}</TableCell>
                                    <TableCell>{campaign.clicks.toLocaleString()}</TableCell>
                                    <TableCell className="text-right">
                                        {campaign.status === 'Active' ? (
                                             <Button variant="outline" size="sm">
                                                <LineChart className="mr-2 h-4 w-4" /> View Stats
                                            </Button>
                                        ) : (
                                            <Button variant="secondary" size="sm" onClick={() => handleChoosePlan(campaign.tier)}>Renew</Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center">
                                        You have no products to advertise. Add a product to get started.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
