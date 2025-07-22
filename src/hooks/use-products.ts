

'use client';

import * as React from 'react';
import type { Product, User } from '@/lib/types';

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
    const users: User[] = JSON.parse(localStorage.getItem('users') || '[]');
    const products: Product[] = item ? JSON.parse(item) : [];

    // Hydrate products with seller images
    return products.map(product => {
        const seller = users.find(u => u.id === product.sellerId);
        return {
            ...product,
            sellerImage: seller?.image,
        };
    });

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
        if (event.key === 'products' || event.key === 'users') {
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
      // We stringify a version without the sellerImage to avoid recursive storage updates
      const coreProductData = products.map(({sellerImage, ...rest}) => rest);
      if (JSON.stringify(coreProductData) !== existingData) {
        localStorage.setItem('products', JSON.stringify(coreProductData));
      }
    } catch (error) {
      console.warn('Error writing products to localStorage', error);
    }
  }, [products]);

  const addProduct = (productData: Omit<Product, 'createdAt'>) => {
    const newProduct: Product = {
      ...productData,
      createdAt: new Date().toISOString(), // Add timestamp on creation
    };
    setProducts((currentProducts) => {
      // Add new product to the beginning of the array
      return [newProduct, ...currentProducts];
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
