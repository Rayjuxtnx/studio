
'use client';

import * as React from 'react';
import type { Order } from '@/lib/types';
import { useAuth } from './use-auth';
import { createClient } from '@/lib/supabase/client';

type OrdersState = {
  orders: Order[];
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
};

const OrdersContext = React.createContext<OrdersState | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const supabase = createClient();
  const [allOrders, setAllOrders] = React.useState<Order[]>([]);

  React.useEffect(() => {
    const fetchOrders = async () => {
        const { data, error } = await supabase.from('orders').select('*');
        if (data) {
            setAllOrders(data as Order[]);
        }
        if (error) {
            console.error("Error fetching orders:", error);
        }
    };
    fetchOrders();
  }, [supabase]);
  
  const addOrder = async (orderData: Order) => {
    const { data, error } = await supabase.from('orders').insert([orderData]).select();
    if (data) {
        setAllOrders((currentOrders) => [data[0] as Order, ...currentOrders]);
    }
    if (error) {
        console.error("Error adding order:", error);
    }
  };
  
  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select();

    if (data) {
        setAllOrders((currentOrders) =>
          currentOrders.map((order) =>
            order.id === orderId ? { ...order, status } : order
          )
        );
    }
    if(error){
        console.error("Error updating order status:", error);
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
