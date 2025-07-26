
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, MoreHorizontal, Eye, Star, ShoppingBag, Trash2 } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' | 'outline' } = {
  Active: 'default',
  Pending: 'secondary',
  Rejected: 'destructive',
  'Out of Stock': 'outline',
};

export default function AdminListingsPage() {
    const { toast } = useToast();
    const [allProducts, setAllProducts] = React.useState<Product[]>([]);
    const [allUsers, setAllUsers] = React.useState<User[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');

    React.useEffect(() => {
        try {
            const productsFromStorage = localStorage.getItem('products');
            const usersFromStorage = localStorage.getItem('users');
            if (productsFromStorage) {
                setAllProducts(JSON.parse(productsFromStorage));
            }
            if (usersFromStorage) {
                setAllUsers(JSON.parse(usersFromStorage));
            }
        } catch (error) {
            console.error("Failed to load data from storage", error);
        }
    }, []);

    const updateProductInStateAndStorage = (updatedProduct: Product) => {
        const newProducts = allProducts.map(p => p.id === updatedProduct.id ? updatedProduct : p);
        setAllProducts(newProducts);
        localStorage.setItem('products', JSON.stringify(newProducts));
    };
    
    const deleteProductFromStateAndStorage = (productId: string) => {
        const productToDelete = allProducts.find(p => p.id === productId);
        if (productToDelete) {
            const newProducts = allProducts.filter(p => p.id !== productId);
            setAllProducts(newProducts);
            localStorage.setItem('products', JSON.stringify(newProducts));
            toast({
                title: 'Product Deleted',
                description: `Product "${productToDelete.name}" has been permanently removed.`,
                variant: 'destructive',
            });
        }
    };
    
    const handleListingAction = (productId: string, newStatus: Product['status']) => {
        const product = allProducts.find(p => p.id === productId);
        if (product) {
            const updatedProduct: Product = { ...product, status: newStatus };
            updateProductInStateAndStorage(updatedProduct);
            toast({
                title: `Listing ${newStatus}`,
                description: `Product "${product.name}" has been updated.`,
            });
        }
    };
    
    const toggleFeatured = (productId: string) => {
        const product = allProducts.find(p => p.id === productId);
        if (product) {
            const updatedProduct: Product = { ...product, isFeatured: !product.isFeatured };
            updateProductInStateAndStorage(updatedProduct);
            toast({
                title: product.isFeatured ? 'Featured Removed' : 'Product Featured',
                description: `"${product.name}" is ${!product.isFeatured ? 'now' : 'no longer'} featured.`,
            });
        }
    };

    const filteredProducts = allProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const pendingListings = filteredProducts.filter(p => p.status === 'Pending');

    const ListingsTable = ({ listings }: { listings: Product[] }) => (
        <div className="space-y-4 md:hidden">
            {listings.length > 0 ? (
                listings.map((product) => {
                    const seller = allUsers.find(u => u.id === product.sellerId);
                    return (
                        <Card key={product.id}>
                            <CardContent className="p-4 flex gap-4">
                                <Image src={product.image} alt={product.name} width={80} height={80} className="rounded-md object-cover" />
                                <div className="flex-1 space-y-1">
                                    <p className="font-semibold">{product.name}</p>
                                    <p className="text-sm text-muted-foreground">KES {product.price.toLocaleString()}</p>
                                    <p className="text-xs text-muted-foreground">Sold by {seller?.name || product.sellerName}</p>
                                    <Badge variant={statusVariantMap[product.status || 'Pending']}>{product.status}</Badge>
                                </div>
                                <div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                             <DropdownMenuItem onClick={() => handleListingAction(product.id, 'Active')}>Approve</DropdownMenuItem>
                                             <DropdownMenuItem onClick={() => handleListingAction(product.id, 'Rejected')}>Reject</DropdownMenuItem>
                                             <DropdownMenuItem onClick={() => toggleFeatured(product.id)}>{product.isFeatured ? 'Un-feature' : 'Feature'}</DropdownMenuItem>
                                             <DropdownMenuSeparator/>
                                             <DropdownMenuItem className="text-destructive" onClick={() => deleteProductFromStateAndStorage(product.id)}>Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </CardContent>
                        </Card>
                    )
                })
            ) : (
                 <div className="text-center py-10">No listings match your search.</div>
            )}
        </div>
    );
    
    const DesktopListingsTable = ({ listings }: { listings: Product[] }) => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {listings.length > 0 ? (
                    listings.map((product) => {
                        const seller = allUsers.find(u => u.id === product.sellerId);
                        return (
                            <TableRow key={product.id}>
                                <TableCell className="flex items-center gap-4">
                                    <Image src={product.image} alt={product.name} width={40} height={40} className="rounded-md object-cover" />
                                    <div>
                                        <p className="font-medium">{product.name}</p>
                                        <p className="text-xs text-muted-foreground">{product.category}</p>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={seller?.image} />
                                            <AvatarFallback>{seller?.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <p>{seller?.name || product.sellerName}</p>
                                    </div>
                                </TableCell>
                                <TableCell>KES {product.price.toLocaleString()}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariantMap[product.status || 'Pending']}>{product.status}</Badge>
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
                                            <DropdownMenuItem asChild>
                                                <Link href={`/seller/${product.sellerId}`} target="_blank">
                                                    <Eye className="mr-2 h-4 w-4" /> View Seller Profile
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => handleListingAction(product.id, 'Active')}>
                                                <Check className="mr-2 h-4 w-4 text-green-500" /> Approve
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleListingAction(product.id, 'Rejected')}>
                                                <X className="mr-2 h-4 w-4 text-red-500" /> Reject
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => toggleFeatured(product.id)}>
                                                <Star className="mr-2 h-4 w-4 text-amber-500" /> {product.isFeatured ? 'Un-feature' : 'Feature'}
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem
                                                        className="text-destructive"
                                                        onSelect={(e) => e.preventDefault()}
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. This will permanently delete the product
                                                            "{product.name}" from the platform.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            className="bg-destructive hover:bg-destructive/90"
                                                            onClick={() => deleteProductFromStateAndStorage(product.id)}
                                                        >
                                                            Yes, delete product
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No listings match your search.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold font-headline">Listings Management</h1>
            <p className="text-muted-foreground">Approve, reject, and manage all product and service listings.</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
            <Tabs defaultValue="pending">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 md:p-6">
                    <TabsList>
                        <TabsTrigger value="pending">
                            Pending Listings
                            {pendingListings.length > 0 && 
                                <Badge className="ml-2 bg-primary/20 text-primary">{pendingListings.length}</Badge>
                            }
                        </TabsTrigger>
                        <TabsTrigger value="all">All Listings</TabsTrigger>
                    </TabsList>
                     <div className="w-full md:w-auto md:max-w-sm">
                        <Input 
                            placeholder="Search by product, seller, category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <TabsContent value="pending" className="mt-0">
                     <div className="md:hidden"><ListingsTable listings={pendingListings} /></div>
                     <div className="hidden md:block"><DesktopListingsTable listings={pendingListings} /></div>
                </TabsContent>
                <TabsContent value="all" className="mt-0">
                    <div className="md:hidden"><ListingsTable listings={filteredProducts} /></div>
                     <div className="hidden md:block"><DesktopListingsTable listings={filteredProducts} /></div>
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
