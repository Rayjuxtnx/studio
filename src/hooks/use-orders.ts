'use client';

import * as React from 'react';
import type { Order } from '@/lib/types';
import { useAuth } from './use-auth';

type OrdersState = {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
};

const OrdersContext = React.createContext<OrdersState | undefined>(undefined);

const getInitialState = (): Order[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const item = window.localStorage.getItem('orders');
    return item ? JSON.parse(item) : [];
  } catch (error) {
    console.warn('Error reading orders from localStorage', error);
    return [];
  }
};

export const OrdersProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [allOrders, setAllOrders] = React.useState<Order[]>(getInitialState);

  React.useEffect(() => {
    try {
      window.localStorage.setItem('orders', JSON.stringify(allOrders));
    } catch (error) {
      console.warn('Error writing orders to localStorage', error);
    }
  }, [allOrders]);
  
  const addOrder = (order: Order) => {
    setAllOrders((currentOrders) => [order, ...currentOrders]);
  };
  
  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setAllOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );
  };
  
  const orders = React.useMemo(() => {
    if (!user) return [];
    
    // Buyers see orders they created.
    if (user.role === 'buyer') {
        return allOrders.filter(order => order.buyerId === user.id);
    }
    
    // Sellers see orders containing their products.
    if (user.role === 'seller') {
        return allOrders.filter(order => order.items.some(item => item.product.sellerId === user.id));
    }

    // Other roles might have different logic in the future. For now, they see nothing.
    return [];

  }, [allOrders, user]);

  return React.createElement(
    OrdersContext.Provider,
    { value: { orders: allOrders, addOrder, updateOrderStatus } },
    children
  );
};

export const useOrders = () => {
  const context = React.useContext(OrdersContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrdersProvider');
  }
  return context;
};
