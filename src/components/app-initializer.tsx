'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();
    
    React.useEffect(() => {
        // Stop the loading overlay when the route changes
        stopLoading();
    }, [pathname, stopLoading]);

    React.useEffect(() => {
        // This effect can be used for any initial setup on client load.
        // For now, we are starting with a clean slate, so no data is seeded.
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
