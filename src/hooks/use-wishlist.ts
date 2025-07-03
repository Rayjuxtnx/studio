'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';
import { useToast } from './use-toast';

export type WishlistItem = Product;

type WishlistState = {
  items: WishlistItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
};

const WishlistContext = React.createContext<WishlistState | undefined>(undefined);

const getInitialState = (): WishlistItem[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem('wishlist');
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.warn('Error reading wishlist from localStorage', error);
    return [];
  }
};

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = React.useState<WishlistItem[]>(getInitialState);
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      window.localStorage.setItem('wishlist', JSON.stringify(items));
    } catch (error) {
      console.warn('Error writing wishlist to localStorage', error);
    }
  }, [items]);

  const addItem = (product: Product) => {
    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex(
        (item) => item.id === product.id
      );
      if (existingItemIndex > -1) {
        toast({
          title: 'Already in wishlist',
          description: `"${product.name}" is already in your wishlist.`,
          variant: 'destructive'
        });
        return currentItems;
      }
      toast({ title: 'Added to wishlist!', description: `"${product.name}" has been added to your wishlist.` });
      return [...currentItems, product];
    });
  };

  const removeItem = (productId: string) => {
    setItems((currentItems) => {
        const itemToRemove = currentItems.find(item => item.id === productId);
        if (itemToRemove) {
            toast({ title: 'Removed from wishlist', description: `"${itemToRemove.name}" has been removed.` });
        }
        return currentItems.filter((item) => item.id !== productId)
    });
  };
  
  const isInWishlist = (productId: string) => {
    return items.some(item => item.id === productId);
  };

  return React.createElement(
    WishlistContext.Provider,
    { value: { items, addItem, removeItem, isInWishlist } },
    children
  );
};

export const useWishlist = () => {
  const context = React.useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
