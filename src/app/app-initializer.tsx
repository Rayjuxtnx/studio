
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
    
    return null; // This component doesn't render anything to the DOM.
}
