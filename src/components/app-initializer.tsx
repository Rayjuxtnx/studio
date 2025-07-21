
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
        // This effect seeds the application with initial data if it doesn't already exist.
        // For a clean start, we now begin with empty arrays for users, products, and orders.
        try {
            if (!localStorage.getItem('users')) {
                localStorage.setItem('users', JSON.stringify(mockUsers));
            }

            if (!localStorage.getItem('products')) {
                localStorage.setItem('products', JSON.stringify(mockProducts));
            }
            
            if (!localStorage.getItem('orders')) {
                localStorage.setItem('orders', JSON.stringify(mockOrders));
            }
        } catch (error) {
            // Silently fail on localStorage access error (e.g., in private browsing)
        }
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
