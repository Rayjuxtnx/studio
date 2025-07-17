
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTheme } from 'next-themes';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { currencies } from '@/lib/currencies';
import { mvpLanguages } from '@/lib/languages';
import { Sun, Moon, MonitorSmartphone, LayoutTemplate, Palette, Globe, Image as ImageIcon, Star, Settings2, ShieldCheck, FileCheck2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminSettingsPage() {
    const { theme, setTheme } = useTheme();
    const { toast } = useToast();

    const handleSave = (settingName: string) => {
        toast({
            title: "Settings Saved",
            description: `${settingName} settings have been updated.`
        })
    }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-headline">System Settings</h1>
        <p className="text-muted-foreground">Manage platform-wide configurations and rules.</p>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><LayoutTemplate className="h-5 w-5" /> Homepage Management</CardTitle>
                    <CardDescription>Control the content and layout of your landing page.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="banner-image">Landing Page Banner Image URL</Label>
                        <div className="flex items-center gap-2">
                            <ImageIcon className="h-4 w-4 text-muted-foreground" />
                            <Input id="banner-image" placeholder="https://placehold.co/1920x1080.png" />
                        </div>
                         <p className="text-xs text-muted-foreground">This image appears as the background on the login and signup pages.</p>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="featured-categories">Featured Categories</Label>
                         <div className="flex items-center gap-2">
                            <Star className="h-4 w-4 text-muted-foreground" />
                            <Input id="featured-categories" placeholder="e.g., Fashion, Electronics, Home Decor" />
                        </div>
                        <p className="text-xs text-muted-foreground">Comma-separated list of categories to feature on the homepage.</p>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSave("Homepage")}>Save Homepage Settings</Button>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Settings2 className="h-5 w-5" /> Platform Rules</CardTitle>
                    <CardDescription>Define business logic and constraints for the platform.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="max-unverified-products">Max Products without KYC</Label>
                         <div className="flex items-center gap-2">
                            <FileCheck2 className="h-4 w-4 text-muted-foreground" />
                            <Input id="max-unverified-products" type="number" defaultValue="5" />
                        </div>
                        <p className="text-xs text-muted-foreground">The maximum number of products a seller can list before requiring KYC verification.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="verification-level">Default Verification Level</Label>
                         <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                             <Select defaultValue="level-1">
                                <SelectTrigger id="verification-level">
                                    <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="level-1">Level 1: Email Required</SelectItem>
                                    <SelectItem value="level-2">Level 2: Phone Required</SelectItem>
                                    <SelectItem value="level-3">Level 3: KYC Required</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <p className="text-xs text-muted-foreground">Set the minimum verification needed for new users to perform actions.</p>
                    </div>
                </CardContent>
                 <CardFooter>
                    <Button onClick={() => handleSave("Platform Rules")}>Save Rules</Button>
                </CardFooter>
            </Card>

        </div>
        <div className="lg:col-span-1 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Regionalization</CardTitle>
                    <CardDescription>Set default language and currency for new visitors.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="default-language">Default Language</Label>
                        <Select defaultValue="English">
                            <SelectTrigger id="default-language">
                                <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                            <SelectContent>
                                {mvpLanguages.map((lang) => (
                                    <SelectItem key={lang.name} value={lang.name}>
                                        {lang.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="default-currency">Default Currency</Label>
                        <Select defaultValue="KES">
                            <SelectTrigger id="default-currency">
                                <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent>
                                {currencies.map((region) => (
                                    <React.Fragment key={region.name}>
                                         <Label className="px-2 py-1.5 text-xs font-semibold">{region.name}</Label>
                                        {region.currencies.map((c) => (
                                        <SelectItem key={`${c.code}-${c.country}`} value={c.code}>
                                            {c.code} - {c.name}
                                        </SelectItem>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={() => handleSave("Regionalization")}>Save Regional Settings</Button>
                </CardFooter>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5" /> Display Theme</CardTitle>
                    <CardDescription>Select your preferred color scheme for the dashboard.</CardDescription>
                </CardHeader>
                <CardContent>
                    <RadioGroup value={theme} onValueChange={setTheme} className="space-y-1">
                        <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="light" id="light" />
                            <Sun className="h-4 w-4" />
                            <span>Light</span>
                        </Label>
                        <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="dark" id="dark" />
                            <Moon className="h-4 w-4" />
                            <span>Dark</span>
                        </Label>
                        <Label className="flex items-center gap-3 p-2 rounded-md cursor-pointer hover:bg-muted/50">
                            <RadioGroupItem value="system" id="system" />
                            <MonitorSmartphone className="h-4 w-4" />
                            <span>System</span>
                        </Label>
                    </RadioGroup>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
