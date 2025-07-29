
'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';
import { getProducts, addProduct as addProductAction } from '@/app/actions/product-actions';
import { createClient } from '@/lib/supabase/client';

type ProductsState = {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
};

const ProductsContext = React.createContext<ProductsState | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = React.useState<Product[]>([]);
  const supabase = createClient();

  const fetchProducts = React.useCallback(async () => {
      const serverProducts = await getProducts();
      setProducts(serverProducts);
    }, []);

  React.useEffect(() => {
    fetchProducts();
    
    const channel = supabase
      .channel('products_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
          console.log('Product change received!', payload);
          fetchProducts();
      })
      .subscribe();

    return () => {
        supabase.removeChannel(channel);
    };

  }, [supabase, fetchProducts]);

  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct = await addProductAction(productData);
    if (newProduct) {
      setProducts((currentProducts) => [newProduct, ...currentProducts]);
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
