
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, CheckCircle, Eye, LineChart, Megaphone, Star, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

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

const mockCampaigns = [
    {
        id: 'ad-001',
        productName: 'Handwoven Kente Scarf',
        status: 'Active',
        tier: 'Gold',
        expires: '25 days remaining',
        views: '12,500',
        clicks: '342'
    },
     {
        id: 'ad-002',
        productName: 'Spiced Coffee Beans',
        status: 'Expired',
        tier: 'Bronze',
        expires: 'Expired 5 days ago',
        views: '3,200',
        clicks: '45'
    }
];

export default function AdvertisingPage() {
    const { toast } = useToast();

    const handleChoosePlan = (planName: string) => {
        toast({
            title: `${planName} Plan Selected!`,
            description: `Proceed to checkout to activate your ${planName} ad subscription.`
        })
    }
    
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
                        <p className="text-3xl font-bold">15,700</p>
                    </div>
                     <div className="p-6 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Total Clicks</p>
                        <p className="text-3xl font-bold">387</p>
                    </div>
                     <div className="p-6 border rounded-lg">
                        <p className="text-sm font-medium text-muted-foreground">Click-Through Rate (CTR)</p>
                        <p className="text-3xl font-bold">2.46%</p>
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
                            {mockCampaigns.map(campaign => (
                                <TableRow key={campaign.id}>
                                    <TableCell className="font-medium">{campaign.productName}</TableCell>
                                    <TableCell>
                                        <Badge variant={campaign.status === 'Active' ? 'default' : 'secondary'}>{campaign.status}</Badge>
                                    </TableCell>
                                    <TableCell>{campaign.tier}</TableCell>
                                    <TableCell>{campaign.expires}</TableCell>
                                    <TableCell>{campaign.views}</TableCell>
                                    <TableCell>{campaign.clicks}</TableCell>
                                    <TableCell className="text-right">
                                        {campaign.status === 'Active' ? (
                                             <Button variant="outline" size="sm">
                                                <LineChart className="mr-2 h-4 w-4" /> View Stats
                                            </Button>
                                        ) : (
                                            <Button variant="secondary" size="sm">Renew</Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

        </div>
    )
}
