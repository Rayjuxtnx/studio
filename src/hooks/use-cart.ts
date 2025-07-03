'use client';

import * as React from 'react';
import type { Product } from '@/lib/types';

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = React.createContext<CartState | undefined>(undefined);

const getInitialState = (): CartItem[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem('cart');
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.warn('Error reading cart from localStorage', error);
    return [];
  }
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = React.useState<CartItem[]>(getInitialState);

  React.useEffect(() => {
    try {
      window.localStorage.setItem('cart', JSON.stringify(items));
    } catch (error) {
      console.warn('Error writing cart to localStorage', error);
    }
  }, [items]);

  const addItem = (product: Product, quantity: number = 1) => {
    setItems((currentItems) => {
      const existingItemIndex = currentItems.findIndex(
        (item) => item.product.id === product.id
      );
      if (existingItemIndex > -1) {
        const newItems = [...currentItems];
        newItems[existingItemIndex].quantity += quantity;
        return newItems;
      }
      return [...currentItems, { product, quantity }];
    });
  };

  const removeItem = (productId: string) => {
    setItems((currentItems) =>
      currentItems.filter((item) => item.product.id !== productId)
    );
  };

  const updateItemQuantity = (productId: string, quantity: number) => {
    setItems((currentItems) => {
      const newItems = [...currentItems];
      const itemIndex = newItems.findIndex(item => item.product.id === productId);
      if (itemIndex > -1) {
        if (quantity > 0) {
          newItems[itemIndex].quantity = quantity;
        } else {
          return newItems.filter(item => item.product.id !== productId);
        }
      }
      return newItems;
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  return React.createElement(
    CartContext.Provider,
    { value: { items, addItem, removeItem, updateItemQuantity, clearCart } },
    children
  );
};

export const useCart = () => {
  const context = React.useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
