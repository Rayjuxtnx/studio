

'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Upload } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import * as React from 'react';
import Image from 'next/image';
import { useProducts } from '@/hooks/use-products';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

const productFormSchema = z.object({
  productName: z.string().min(3, { message: 'Product name must be at least 3 characters.' }),
  description: z.string().min(10, { message: 'Please write a short description.' }),
  category: z.string().min(1, { message: 'Please enter a category.' }),
  price: z.coerce.number().positive({ message: 'Price must be a positive number.' }),
  stock: z.coerce.number().int().min(0, { message: 'Stock cannot be negative.' }),
  negotiable: z.boolean().default(false),
  image: z.any().refine((files) => files?.length === 1, 'Product image is required.'),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function AddProductForm() {
  const { addProduct } = useProducts();
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productName: '',
      description: '',
      negotiable: false,
      category: '',
      stock: 1,
    },
  });

  const { formState: { isSubmitting } } = form;

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(data: ProductFormValues) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to list a product.' });
      return;
    }

    const imageFile = data.image[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      const newProduct: Product = {
        id: `prod_${Date.now()}`,
        name: data.productName,
        description: data.description,
        price: data.price,
        image: reader.result as string,
        category: data.category,
        negotiable: data.negotiable,
        sellerId: user.id,
        sellerName: user.name,
        stock: data.stock,
        status: 'Active',
        createdAt: new Date().toISOString(),
      };

      addProduct(newProduct);

      toast({
        title: 'Product Listed!',
        description: `Your product "${data.productName}" is now live on the platform.`,
      });

      router.push('/dashboard/seller');
    };

    reader.readAsDataURL(imageFile);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Image</FormLabel>
              <FormControl>
                <div className="w-full aspect-video rounded-md border-2 border-dashed border-muted-foreground/50 flex flex-col items-center justify-center bg-muted/20 hover:bg-muted/50 transition-colors">
                  {imagePreview ? (
                    <Image src={imagePreview} alt="Product preview" width={400} height={225} className="w-full h-full object-cover rounded-md" />
                  ) : (
                    <div className="text-center p-4">
                      <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                      <p className="mt-2 text-sm text-muted-foreground">Click the button below to upload an image</p>
                    </div>
                  )}
                  <Button type="button" variant="outline" className="mt-4" onClick={() => fileInputRef.current?.click()}>
                    {imagePreview ? 'Change' : 'Select'} Image
                  </Button>
                  <Input
                    {...field}
                    value={undefined}
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => {
                      field.onChange(e.target.files);
                      handleImageChange(e);
                    }}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="productName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Handwoven Kente Scarf" {...field} />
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
                <FormLabel>Product Description</FormLabel>
                <FormControl>
                    <Textarea placeholder="Describe your product, its features, and why customers should buy it." className="min-h-[120px]" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
             <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Fashion, Home Decor" {...field} />
                  </FormControl>
                  <FormDescription>Enter a custom category for your product.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Price (KES)</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="e.g., 3500" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Stock Quantity</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="e.g., 10" {...field} />
                </FormControl>
                 <FormDescription>How many items are available.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <FormField
                control={form.control}
                name="negotiable"
                render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                    <FormLabel className="text-base">Price Negotiable?</FormLabel>
                    <FormDescription>
                        Allow customers to make offers on this product.
                    </FormDescription>
                    </div>
                    <FormControl>
                    <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                    />
                    </FormControl>
                </FormItem>
                )}
            />
        <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
            {isSubmitting ? 'Listing Product...' : 'List Product'}
        </Button>
      </form>
    </Form>
  );
}
