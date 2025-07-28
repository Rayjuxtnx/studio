
'use server';

import { createClient } from '@/lib/supabase/server';
import type { Order } from '@/lib/types';

export async function getOrders(): Promise<Order[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('date', { ascending: false });

    if (error) {
        console.error('Error fetching orders:', error);
        return [];
    }
    return data as Order[];
}

export async function addOrder(orderData: Order): Promise<Order | null> {
    const supabase = createClient();
    
    const { data, error } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();
    
    if (error) {
        console.error("Error adding order:", error);
        return null;
    }
    return data as Order;
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<Order | null> {
    const supabase = createClient();

    const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();
    
    if (error) {
        console.error("Error updating order status:", error);
        return null;
    }
    return data as Order;
}
