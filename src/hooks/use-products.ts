
'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';
import { allProducts as placeholderProducts } from '@/lib/placeholder-data';

type ProductsState = {
  products: Product[];
  addProduct: (product: Product) => Promise<void>;
};

const ProductsContext = React.createContext<ProductsState | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = React.useState<Product[]>([]);

  const fetchProducts = React.useCallback(() => {
    try {
      const storedProducts = localStorage.getItem('products');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        // Initialize with placeholder data if nothing is in storage
        localStorage.setItem('products', JSON.stringify(placeholderProducts));
        setProducts(placeholderProducts);
      }
    } catch (e) {
      console.error("Failed to load products from localStorage", e);
      setProducts(placeholderProducts); // Fallback
    }
  }, []);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const addProduct = async (productData: Product) => {
    try {
      const currentProducts = JSON.parse(localStorage.getItem('products') || '[]');
      const updatedProducts = [productData, ...currentProducts];
      localStorage.setItem('products', JSON.stringify(updatedProducts));
      setProducts(updatedProducts);
    } catch (e) {
      console.error("Failed to add product to localStorage", e);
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
