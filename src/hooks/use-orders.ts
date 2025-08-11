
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

  const fetchOrders = React.useCallback(() => {
    try {
      const storedOrders = localStorage.getItem('orders');
      if (storedOrders) {
        setAllOrders(JSON.parse(storedOrders));
      }
    } catch (e) {
      console.error("Failed to load orders from localStorage", e);
    }
  }, []);

  React.useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);
  
  const addOrder = async (orderData: Order) => {
    try {
      const currentOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      const updatedOrders = [orderData, ...currentOrders];
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setAllOrders(updatedOrders);
    } catch (e) {
      console.error("Failed to add order to localStorage", e);
    }
  };
  
  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
     try {
      const currentOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
      const updatedOrders = currentOrders.map(order => 
        order.id === orderId ? { ...order, status } : order
      );
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
      setAllOrders(updatedOrders);
    } catch (e) {
      console.error("Failed to update order status in localStorage", e);
    }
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
