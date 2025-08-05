
'use client';

import * as React from 'react';
import type { Order } from '@/lib/types';

type OrdersState = {
  orders: Order[];
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
};

const OrdersContext = React.createContext<OrdersState | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: React.ReactNode }) => {
  const [allOrders, setAllOrders] = React.useState<Order[]>([]);

  const fetchOrders = React.useCallback(async () => {
    // No-op for frontend-only mode
  }, []);

  React.useEffect(() => {
    // No-op for frontend-only mode
  }, []);
  
  const addOrder = async (orderData: Order) => {
    // No-op for frontend-only mode
  };
  
  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    // No-op for frontend-only mode
  };
  
  const value = { orders: allOrders, addOrder, updateOrderStatus };

  return React.createElement(
    OrdersContext.Provider,
    { value },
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
