'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles } from 'lucide-react';
import { useFormState } from 'react-dom';
import { generateDescriptionAction } from './actions';
import { Switch } from '@/components/ui/switch';
import * as React from 'react';

const productFormSchema = z.object({
  productName: z.string().min(3, { message: 'Product name must be at least 3 characters.' }),
  productFeatures: z.string().min(10, { message: 'Please list some key features.' }),
  targetAudience: z.string().min(3, { message: 'Describe your target audience.' }),
  keywords: z.string().min(3, { message: 'Please provide some keywords.' }),
  tone: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().positive({ message: 'Price must be a positive number.' }),
  negotiable: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const initialState = {
  description: '',
  error: null,
};

export function AddProductForm() {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      productName: '',
      productFeatures: '',
      targetAudience: '',
      keywords: '',
      tone: 'Friendly',
      description: '',
      negotiable: false,
    },
  });

  const [state, formAction] = useFormState(generateDescriptionAction, initialState);

  const handleGenerateDescription = async () => {
    const values = form.getValues();
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value) {
        formData.append(key, value.toString());
      }
    });
    formAction(formData);
  };
  
  React.useEffect(() => {
    if (state.description) {
      form.setValue('description', state.description, { shouldValidate: true });
    }
    // Optionally handle state.error here, e.g., with a toast
  }, [state, form]);

  function onSubmit(data: ProductFormValues) {
    console.log(data);
    alert('Product submitted! (This is a demo)');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
          name="productFeatures"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Key Features</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., Authentic silk thread, vibrant colors, 6 feet long" {...field} />
              </FormControl>
              <FormDescription>Comma-separated list of key features.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FormField
            control={form.control}
            name="targetAudience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target Audience</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Fashion enthusiasts, tourists" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="keywords"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SEO Keywords</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., african fashion, ghana, kente" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="space-y-2">
            <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Product Description</FormLabel>
                <FormControl>
                    <Textarea placeholder="Our AI will generate a description for you, or you can write your own." className="min-h-[120px]" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
             <Button type="button" variant="outline" onClick={handleGenerateDescription} className="bg-accent/20 border-accent/50 text-accent-foreground hover:bg-accent/30">
                <Sparkles className="mr-2 h-4 w-4" />
                Generate with AI
            </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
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
        </div>
        <Button type="submit" className="w-full md:w-auto">List Product</Button>
      </form>
    </Form>
  );
}
