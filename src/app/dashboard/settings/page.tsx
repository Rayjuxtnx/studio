
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { Trash2, Home, PlusCircle } from 'lucide-react';

const mockAddresses = [
    // This array is intentionally empty to reflect a new user's dashboard.
    // Example structure:
    /*
    {
        id: '1',
        label: 'Home',
        address: '123 Main St, Parklands',
        city: 'Nairobi',
        country: 'Kenya',
        isDefault: true,
    }
    */
]

export default function SettingsPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold font-headline">Settings</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>Update your personal details here.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name</Label>
                                <Input id="name" defaultValue={user?.name} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" type="email" placeholder="e.g., user@example.com" disabled />
                                <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
                            </div>
                            <Button>Save Changes</Button>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Delivery Instructions</CardTitle>
                            <CardDescription>Add notes for the delivery person.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Textarea placeholder="e.g., Leave the package at the reception." />
                            <Button>Save Instructions</Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping Addresses</CardTitle>
                            <CardDescription>Manage your saved addresses.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             {mockAddresses.length === 0 ? (
                                <div className="text-center text-muted-foreground py-8">
                                    <Home className="mx-auto h-12 w-12" />
                                    <p className="mt-4">No addresses saved.</p>
                                </div>
                             ) : (
                                mockAddresses.map(addr => (
                                    <div key={addr.id} className="border rounded-md p-4 relative">
                                        <p className="font-semibold">{addr.label} {addr.isDefault && <span className="text-xs text-primary font-normal">(Default)</span>}</p>
                                        <p className="text-sm text-muted-foreground">{addr.address}</p>
                                        <p className="text-sm text-muted-foreground">{addr.city}, {addr.country}</p>
                                        <div className="absolute top-2 right-2 flex gap-1">
                                            <Button variant="ghost" size="icon" className="h-7 w-7"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                        </div>
                                    </div>
                                ))
                             )}
                             <Button variant="outline" className="w-full">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add New Address
                             </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
