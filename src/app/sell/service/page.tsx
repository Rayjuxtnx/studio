
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { addDays, isAfter } from 'date-fns';
import { Gem, Rocket, ShieldCheck, BarChart, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';

const serviceFormSchema = z.object({
  title: z.string().min(5, { message: 'Service title must be at least 5 characters.' }),
  category: z.string().min(3, { message: 'Please enter a category.' }),
  description: z.string().min(20, { message: 'Please provide a detailed description of your service.' }),
  pricingModel: z.enum(['fixed', 'hourly', 'project'], { required_error: 'You need to select a pricing model.' }),
  price: z.coerce.number().positive({ message: 'Price must be a positive number.' }),
});

type ServiceFormValues = z.infer<typeof serviceFormSchema>;

export default function SellServicePage() {
  const { user, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
  });

  const { formState: { isSubmitting } } = form;

  const handlePayment = () => {
    const newEndDate = addDays(new Date(), 30);
    updateUser({ subscriptionEndDate: newEndDate.toISOString() });
  };
  
  async function onSubmit(data: ServiceFormValues) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to list a service.' });
        return;
    }

    // In a real app, you'd save this to your database.
    // Here we just show a success toast and redirect.
    console.log({
        ...data,
        providerId: user.id,
        providerName: user.name,
        status: 'Pending',
        createdAt: new Date().toISOString(),
    });

    toast({
        title: 'Service Submitted for Review!',
        description: `Your service "${data.title}" has been submitted and is pending admin approval.`,
    });

    router.push('/dashboard/seller');
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }
  
  const isSubscribed = user.subscriptionEndDate && isAfter(new Date(user.subscriptionEndDate), new Date());

  if (!isSubscribed) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <Gem className="mx-auto h-12 w-12 text-primary mb-4" />
              <CardTitle className="font-headline text-3xl">Activate Your Seller Account</CardTitle>
              <CardDescription>
                A monthly subscription is required to list services.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4 text-sm text-muted-foreground">
                 <p>Your subscription gives you access to list both products and services.</p>
              </div>
              <Button size="lg" className="w-full" onClick={handlePayment}>
                Pay KES 500 / month
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
         <div className="flex flex-col sm:flex-row gap-4 justify-end mb-6">
            <Button variant="outline" asChild>
                <Link href="/sell">
                    <Package className="mr-2 h-4 w-4" />
                    List a Product Instead
                </Link>
            </Button>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">List a New Service</CardTitle>
            <CardDescription>Fill in the details below to offer your service to the community.</CardDescription>
          </CardHeader>
          <CardContent>
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                     <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Service Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Professional Plumbing and Leak Repair" {...field} />
                            </FormControl>
                             <FormDescription>A clear and concise title for your service.</FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Service Category</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., Home Repair, Tutoring, Web Design" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Detailed Description</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Describe what your service includes, your experience, and what makes you the right choice." className="min-h-[150px]" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <FormField
                            control={form.control}
                            name="pricingModel"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Pricing Model</FormLabel>
                                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select how you charge" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="fixed">Fixed Price</SelectItem>
                                    <SelectItem value="hourly">Per Hour</SelectItem>
                                    <SelectItem value="project">Per Project</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormDescription>Choose your billing structure.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Price / Rate (KES)</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="e.g., 2500" {...field} />
                                </FormControl>
                                 <FormDescription>Enter the cost for your service.</FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Submitting...' : 'Submit Service for Review'}
                    </Button>
                </form>
             </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
