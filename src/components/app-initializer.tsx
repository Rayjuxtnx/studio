'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { mockProducts } from '@/lib/products';
import { mockUsers } from '@/lib/users';
import { mockOrders } from '@/lib/orders';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();
    
    React.useEffect(() => {
        // Stop the loading overlay when the route changes
        stopLoading();
    }, [pathname, stopLoading]);

    React.useEffect(() => {
        // This effect runs once on initial client load to seed mock data.
        try {
            const products = localStorage.getItem('products');
            if (!products) {
                localStorage.setItem('products', JSON.stringify(mockProducts));
            }

            const users = localStorage.getItem('users');
            if (!users) {
                localStorage.setItem('users', JSON.stringify(mockUsers));
            }
            
            const orders = localStorage.getItem('orders');
            if (!orders) {
                localStorage.setItem('orders', JSON.stringify(mockOrders));
            }
        } catch (error) {
            console.warn('Could not initialize mock data into localStorage.', error);
        }
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
