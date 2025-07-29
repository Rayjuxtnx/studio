

'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { MoreHorizontal, Search, Eye, Gavel, Car, Building2, HandCoins } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User, LendingPackage } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';


const mockPropertyData: any[] = [];
const mockMotorData: any[] = [];

const statusVariantMap: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  Active: 'default',
  Pending: 'secondary',
  Rejected: 'destructive',
};

const MarketplaceTable = ({ data, type }: { data: any[], type: string }) => {
    const { toast } = useToast();
    const handleAction = (id: string, action: string) => {
        toast({
            title: `${type} Listing ${action}`,
            description: `The listing has been ${action.toLowerCase()}.`,
        });
    };

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Lister</TableHead>
                    <TableHead>Interest Rate</TableHead>
                    <TableHead>Max Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.length > 0 ? data.map(item => (
                    <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.packageName || item.title}</TableCell>
                        <TableCell>{item.lenderName || item.lister}</TableCell>
                        <TableCell>{item.interestRate ? `${item.interestRate}%` : 'N/A'}</TableCell>
                        <TableCell>{item.maxAmount ? `KES ${item.maxAmount.toLocaleString()}`: 'N/A'}</TableCell>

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
                                    <DropdownMenuItem onClick={() => handleAction(item.id, 'Viewed')}>
                                        <Eye className="mr-2 h-4 w-4" /> View Listing
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleAction(item.id, 'Approved')}>
                                        <Gavel className="mr-2 h-4 w-4" /> Approve
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="text-destructive" onClick={() => handleAction(item.id, 'Rejected')}>
                                        <Gavel className="mr-2 h-4 w-4" /> Reject
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No listings in this marketplace.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
    );
};

export default function AdminMarketplacesPage() {
  const [lendingPackages, setLendingPackages] = React.useState<LendingPackage[]>([]);
  const supabase = createClient();
  const { toast } = useToast();
  
  const loadData = React.useCallback(async () => {
    try {
        const { data, error } = await supabase.from('users').select('lending_packages').not('lending_packages', 'is', null);
        if (error) throw error;
        
        const allPackages = data.flatMap(user => user.lending_packages || []);
        setLendingPackages(allPackages);
    } catch (e) {
        console.error("Failed to load marketplace data", e);
        toast({ title: "Error", description: "Could not load lending packages." });
    }
  }, [supabase, toast]);


  React.useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">Marketplace Management</h1>
        <p className="text-muted-foreground">Manage specialized listings for property, motors, and lending.</p>
      </div>

       <Card>
         <CardContent className="p-0">
            <Tabs defaultValue="lending">
                <div className="p-6">
                     <TabsList>
                        <TabsTrigger value="property"><Building2 className="mr-2 h-4 w-4" />Real Estate</TabsTrigger>
                        <TabsTrigger value="motor"><Car className="mr-2 h-4 w-4" />Motor Vehicles</TabsTrigger>
                        <TabsTrigger value="lending"><HandCoins className="mr-2 h-4 w-4" />Lending</TabsTrigger>
                    </TabsList>
                </div>
                <TabsContent value="property" className="mt-0">
                    <MarketplaceTable data={mockPropertyData} type="Property" />
                </TabsContent>
                <TabsContent value="motor" className="mt-0">
                    <MarketplaceTable data={mockMotorData} type="Motor" />
                </TabsContent>
                <TabsContent value="lending" className="mt-0">
                    <MarketplaceTable data={lendingPackages} type="Loan" />
                </TabsContent>
            </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
