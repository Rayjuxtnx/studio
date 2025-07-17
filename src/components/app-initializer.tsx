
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
        // This effect seeds the application with mock data on the first load
        // if it doesn't already exist in localStorage.
        try {
            const hasProducts = localStorage.getItem('products');
            if (!hasProducts) {
                localStorage.setItem('products', JSON.stringify(mockProducts));
            }

            const hasUsers = localStorage.getItem('users');
            if (!hasUsers) {
                localStorage.setItem('users', JSON.stringify(mockUsers));
            }
            
            const hasOrders = localStorage.getItem('orders');
            if (!hasOrders) {
                localStorage.setItem('orders', JSON.stringify(mockOrders));
            }
        } catch (error) {
            // Silently fail on localStorage access error (e.g., in private browsing)
        }
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
