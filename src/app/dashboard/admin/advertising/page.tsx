
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, MoreHorizontal, Eye, Megaphone, DollarSign, Clock, Video } from 'lucide-react';
import type { User, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useProducts } from '@/hooks/use-products';

// Mock data, as we don't have a backend for ads yet.
const mockCampaigns = [
    { 
        id: 'ad_1', 
        productId: 'prod_1', 
        productName: 'Handwoven Kente Scarf',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_1',
        sellerName: 'Adjoa Creations',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Gold',
        status: 'Active',
        views: 12500,
        clicks: 450,
    },
    { 
        id: 'ad_2', 
        productId: 'prod_2', 
        productName: 'Organic Yirgacheffe Coffee Beans',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_2',
        sellerName: 'Yirgacheffe Gold',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Silver',
        status: 'Pending',
        views: 0,
        clicks: 0,
    },
    { 
        id: 'ad_3', 
        productId: 'prod_3', 
        productName: 'Recycled Glass Beads Necklace',
        productImage: 'https://placehold.co/400x400.png',
        sellerId: 'user_3',
        sellerName: 'Krobo Beads Co.',
        sellerImage: 'https://placehold.co/100x100.png',
        tier: 'Bronze',
        status: 'Rejected',
        views: 0,
        clicks: 0,
    }
];


const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  Active: 'default',
  Pending: 'secondary',
  Rejected: 'destructive',
};

export default function AdminAdvertisingPage() {
    const { toast } = useToast();
    const { addProduct } = useProducts();
    const [campaigns, setCampaigns] = React.useState(mockCampaigns);
    const [adTitle, setAdTitle] = React.useState('');
    const [adDescription, setAdDescription] = React.useState('');
    const [adVideoUrl, setAdVideoUrl] = React.useState('');

    
    const handleAction = (campaignId: string, action: 'Approved' | 'Rejected' | 'Suspended') => {
        const campaign = campaigns.find(c => c.id === campaignId);
        if (campaign) {
            toast({
                title: `Ad Campaign ${action}`,
                description: `The campaign for "${campaign.productName}" has been ${action.toLowerCase()}.`,
            });
            // Here you would update the state in a real app
        }
    };

    const handlePostAd = () => {
        if (!adTitle || !adDescription || !adVideoUrl) {
            toast({ title: 'Missing Information', description: 'Please fill in all ad fields.', variant: 'destructive' });
            return;
        }

        const newAdPost: Omit<Product, 'createdAt'> = {
            id: `ad_${Date.now()}`,
            name: adTitle,
            description: adDescription,
            videoUrl: adVideoUrl,
            image: "https://placehold.co/1200x630.png", // Generic thumbnail for video
            'data-ai-hint': 'video announcement',
            price: 0,
            category: 'Announcement',
            sellerId: 'shopza',
            sellerName: 'Shop Za Africa',
            status: 'Active',
            isAd: true,
        };

        addProduct(newAdPost);
        toast({
            title: 'Advertisement Posted!',
            description: 'The new video ad is now live on the homepage and official profile.',
        });
        setAdTitle('');
        setAdDescription('');
        setAdVideoUrl('');
    }
    
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Advertising Management</h1>
            <p className="text-muted-foreground">Approve, monitor, and manage all ad campaigns.</p>
        </div>
      </div>
      
       <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Ad Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">KES 3,500</div>
                    <p className="text-xs text-muted-foreground">This month</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
                    <Megaphone className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{campaigns.filter(c => c.status === 'Active').length}</div>
                    <p className="text-xs text-muted-foreground">Currently running on the platform</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{campaigns.filter(c => c.status === 'Pending').length}</div>
                    <p className="text-xs text-muted-foreground">Ads awaiting your review</p>
                </CardContent>
            </Card>
        </div>

      <Card>
        <CardHeader>
            <CardTitle>Post Official Video Ad</CardTitle>
            <CardDescription>Post an announcement or ad on behalf of Shop Za Africa. This will appear on the homepage.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="ad-title">Ad Title</Label>
                <Input id="ad-title" placeholder="e.g., The Future of Commerce is Here" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="ad-video-url">Video URL</Label>
                <Input id="ad-video-url" placeholder="e.g., https://www.youtube.com/watch?v=..." value={adVideoUrl} onChange={(e) => setAdVideoUrl(e.target.value)} />
                <p className="text-xs text-muted-foreground">Paste a link to a YouTube or Vimeo video.</p>
            </div>
             <div className="space-y-2">
                <Label htmlFor="ad-description">Description</Label>
                <Textarea id="ad-description" placeholder="A brief description for the ad post..." value={adDescription} onChange={(e) => setAdDescription(e.target.value)} />
            </div>
        </CardContent>
        <CardFooter>
            <Button onClick={handlePostAd}>
                <Video className="mr-2 h-4 w-4" />
                Post Ad
            </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>User Ad Campaigns</CardTitle>
            <CardDescription>Review ad campaigns submitted by users.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Advertised Product</TableHead>
                        <TableHead>Seller</TableHead>
                        <TableHead>Tier</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {campaigns.length > 0 ? campaigns.map((campaign) => (
                        <TableRow key={campaign.id}>
                            <TableCell className="flex items-center gap-4">
                                <Image src={campaign.productImage} alt={campaign.productName} width={40} height={40} className="rounded-md object-cover" />
                                <div>
                                    <p className="font-medium">{campaign.productName}</p>
                                    <p className="text-xs text-muted-foreground">Views: {campaign.views.toLocaleString()}</p>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={campaign.sellerImage} />
                                        <AvatarFallback>{campaign.sellerName.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <p>{campaign.sellerName}</p>
                                </div>
                            </TableCell>
                            <TableCell>{campaign.tier}</TableCell>
                            <TableCell>
                                <Badge variant={statusVariantMap[campaign.status]}>{campaign.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                 <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem disabled>
                                            <Eye className="mr-2 h-4 w-4" /> Review Ad Video
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => handleAction(campaign.id, 'Approved')}>
                                            <Check className="mr-2 h-4 w-4 text-green-500" /> Approve
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleAction(campaign.id, 'Rejected')}>
                                            <X className="mr-2 h-4 w-4 text-red-500" /> Reject
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-destructive" onClick={() => handleAction(campaign.id, 'Suspended')}>
                                            <X className="mr-2 h-4 w-4" /> Suspend
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                No active ad campaigns.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
