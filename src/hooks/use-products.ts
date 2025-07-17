
'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';

type ProductsState = {
  products: Product[];
  addProduct: (product: Product) => void;
};

const ProductsContext = React.createContext<ProductsState | undefined>(undefined);

const getInitialState = (): Product[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem('products');
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.warn('Error reading products from localStorage', error);
    return [];
  }
};

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = React.useState<Product[]>(getInitialState);

  React.useEffect(() => {
    // This effect listens for changes in localStorage from other tabs/windows
    const handleStorageChange = (event: StorageEvent) => {
        if (event.key === 'products') {
            setProducts(getInitialState());
        }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  React.useEffect(() => {
    try {
      const existingData = localStorage.getItem('products');
      if (JSON.stringify(products) !== existingData) {
        localStorage.setItem('products', JSON.stringify(products));
      }
    } catch (error) {
      console.warn('Error writing products to localStorage', error);
    }
  }, [products]);

  const addProduct = (product: Product) => {
    setProducts((currentProducts) => {
      // Add new product to the beginning of the array
      return [product, ...currentProducts];
    });
  };

  return React.createElement(
    ProductsContext.Provider,
    { value: { products, addProduct } },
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
