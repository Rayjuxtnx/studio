'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();

    React.useEffect(() => {
        // This effect runs whenever the page route changes, ensuring the loader is hidden.
        stopLoading();
    }, [pathname, stopLoading]);
    
    return null; // This component doesn't render anything to the DOM.
}
