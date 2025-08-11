
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import { allProducts, allUsers } from '@/lib/placeholder-data';
import type { User, Product } from '@/lib/types';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();
    
    React.useEffect(() => {
        stopLoading();
    }, [pathname, stopLoading]);
    
    // Seed localStorage with placeholder data on initial load if it doesn't exist
    React.useEffect(() => {
        try {
            if (!localStorage.getItem('products')) {
                localStorage.setItem('products', JSON.stringify(allProducts));
            }
            if (!localStorage.getItem('users')) {
                const officialLender: User = {
                    id: 'lender_shopza',
                    name: 'Shop Za Africa',
                    businessName: 'Shop Za Africa Lending',
                    email: 'lending@shopza.africa',
                    role: 'shylock',
                    status: 'active',
                    image: '/logo.svg',
                    createdAt: new Date().toISOString(),
                    kyc: {
                        shylockStatus: 'verified'
                    },
                    lendingPackages: [
                        {
                            id: 'pkg_emergency_01',
                            lenderId: 'lender_shopza',
                            lenderName: 'Shop Za Africa Lending',
                            packageName: 'Emergency Business Loan',
                            minAmount: 5000,
                            maxAmount: 50000,
                            interestRate: 10,
                            repaymentPeriodDays: 30,
                            description: 'Quick access funds to cover unexpected business expenses or seize a time-sensitive opportunity.',
                            createdAt: new Date().toISOString()
                        }
                    ]
                };
                localStorage.setItem('users', JSON.stringify([...allUsers, officialLender]));
            }
             if (!localStorage.getItem('reports')) {
                localStorage.setItem('reports', JSON.stringify([]));
            }
             if (!localStorage.getItem('loan_requests')) {
                localStorage.setItem('loan_requests', JSON.stringify([]));
            }
             if (!localStorage.getItem('transactions')) {
                localStorage.setItem('transactions', JSON.stringify([]));
            }
        } catch (error) {
            console.error("Failed to initialize localStorage:", error);
        }
    }, []);

    return null; // This component doesn't render anything to the DOM.
}
