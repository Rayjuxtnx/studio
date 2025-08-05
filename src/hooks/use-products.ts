
'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';

type ProductsState = {
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Promise<void>;
};

const ProductsContext = React.createContext<ProductsState | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = React.useState<Product[]>([]);

  const fetchProducts = React.useCallback(async () => {
      // No-op for frontend-only mode
    }, []);

  React.useEffect(() => {
    // No-op for frontend-only mode
  }, []);

  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    // No-op for frontend-only mode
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
