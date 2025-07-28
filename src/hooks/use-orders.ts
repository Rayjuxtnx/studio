
'use client';

import * as React from 'react';
import type { Order } from '@/lib/types';
import { getOrders, addOrder as addOrderAction, updateOrderStatus as updateOrderStatusAction } from '@/app/actions/order-actions';

type OrdersState = {
  orders: Order[];
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
};

const OrdersContext = React.createContext<OrdersState | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: React.ReactNode }) => {
  const [allOrders, setAllOrders] = React.useState<Order[]>([]);

  React.useEffect(() => {
    const fetchOrders = async () => {
        const serverOrders = await getOrders();
        setAllOrders(serverOrders);
    };
    fetchOrders();
  }, []);
  
  const addOrder = async (orderData: Order) => {
    const newOrder = await addOrderAction(orderData);
    if (newOrder) {
        setAllOrders((currentOrders) => [newOrder, ...currentOrders]);
    }
  };
  
  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    const updatedOrder = await updateOrderStatusAction(orderId, status);
    if (updatedOrder) {
        setAllOrders((currentOrders) =>
          currentOrders.map((order) =>
            order.id === orderId ? updatedOrder : order
          )
        );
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
