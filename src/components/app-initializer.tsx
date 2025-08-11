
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
    
    // Seed localStorage with empty arrays if they don't exist
    React.useEffect(() => {
        try {
            const keysToInitialize = [
                'products',
                'users',
                'reports',
                'loan_requests',
                'transactions',
                'cart',
                'wishlist',
                'requests',
                'orders',
                'jobs'
            ];

            keysToInitialize.forEach(key => {
                if (!localStorage.getItem(key)) {
                    localStorage.setItem(key, JSON.stringify([]));
                }
            });

        } catch (error) {
            console.error("Failed to initialize localStorage:", error);
        }
    }, []);

    return null; // This component doesn't render anything to the DOM.
}
