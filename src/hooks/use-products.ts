
'use client';

import * as React from 'react';
import type { Product, User } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

type ProductsState = {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
};

const ProductsContext = React.createContext<ProductsState | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = React.useState<Product[]>([]);
  const supabase = createClient();

  React.useEffect(() => {
    const fetchProducts = async () => {
        const { data, error } = await supabase.from('products').select('*');
        if (data) {
            setProducts(data as Product[]);
        }
        if (error) {
            console.error("Error fetching products:", error);
        }
    };
    fetchProducts();
  }, [supabase]);

  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct = {
      ...productData,
      id: `prod_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const { data, error } = await supabase
        .from('products')
        .insert([newProduct])
        .select();

    if (data) {
      setProducts((currentProducts) => [data[0], ...currentProducts]);
    }
    if (error) {
        console.error("Error adding product:", error);
    }
  };

  const value = { products, addProduct };

  return React.createElement(
    ProductsContext.Provider,
    { value },
    children
  );
};

export const useProducts = () => {
  const context = React.useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
};
