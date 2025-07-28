
'use server';

import { createClient } from '@/lib/supabase/server';
import type { Product } from '@/lib/types';

export async function getProducts(): Promise<Product[]> {
    const supabase = createClient();
    const { data, error } = await supabase.from('products').select('*');

    if (error) {
        console.error('Error fetching products:', error);
        return [];
    }
    return data as Product[];
}

export async function addProduct(productData: Omit<Product, 'id' | 'createdAt'>): Promise<Product | null> {
    const supabase = createClient();
    const newProduct = {
      ...productData,
      id: `prod_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const { data, error } = await supabase
        .from('products')
        .insert([newProduct])
        .select()
        .single();

    if (error) {
        console.error('Error adding product:', error);
        return null;
    }
    return data as Product;
}
