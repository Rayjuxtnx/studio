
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
            // Check if we've already cleared the data once.
            // This prevents clearing data that the user has created in a new session.
            const isDataInitialized = localStorage.getItem('app_data_initialized_v2');

            if (!isDataInitialized) {
                console.log("First run detected. Clearing all app data from localStorage.");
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
                    'jobs',
                    'currentUser', // Also log out any stale user
                ];

                keysToInitialize.forEach(key => {
                    // Force clear old data and initialize with empty arrays
                    localStorage.setItem(key, JSON.stringify([]));
                });

                // Set the flag to prevent this from running again.
                localStorage.setItem('app_data_initialized_v2', 'true');
            }
        } catch (error) {
            console.error("Failed to initialize localStorage:", error);
        }
    }, []);

    return null; // This component doesn't render anything to the DOM.
}
