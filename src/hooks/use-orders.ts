'use client';

import * as React from 'react';
import type { Order } from '@/lib/types';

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
  const [orders, setOrders] = React.useState<Order[]>(getInitialState);

  React.useEffect(() => {
    try {
      window.localStorage.setItem('orders', JSON.stringify(orders));
    } catch (error) {
      console.warn('Error writing orders to localStorage', error);
    }
  }, [orders]);

  const addOrder = (order: Order) => {
    setOrders((currentOrders) => [order, ...currentOrders]);
  };
  
  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );
  };

  return React.createElement(
    OrdersContext.Provider,
    { value: { orders, addOrder, updateOrderStatus } },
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
