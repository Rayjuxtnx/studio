
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();
    
    React.useEffect(() => {
        stopLoading();
    }, [pathname, stopLoading]);

    React.useEffect(() => {
        try {
            if (localStorage.getItem('users') === null) {
                localStorage.setItem('users', JSON.stringify([]));
            }
            if (localStorage.getItem('products') === null) {
                localStorage.setItem('products', JSON.stringify([]));
            }
            if (localStorage.getItem('orders') === null) {
                localStorage.setItem('orders', JSON.stringify([]));
            }
            if (localStorage.getItem('transactions') === null) {
                localStorage.setItem('transactions', JSON.stringify([]));
            }
            if (localStorage.getItem('reports') === null) {
                localStorage.setItem('reports', JSON.stringify([]));
            }
            if (localStorage.getItem('requests') === null) {
                localStorage.setItem('requests', JSON.stringify([]));
            }
        } catch (error) {
            // Silently fail on localStorage access error (e.g., in private browsing)
        }
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
