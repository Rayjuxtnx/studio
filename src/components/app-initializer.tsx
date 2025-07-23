
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import type { User, LendingPackage } from '@/lib/types';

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
             if (localStorage.getItem('loan_requests') === null) {
                localStorage.setItem('loan_requests', JSON.stringify([]));
            }

            // --- Create Official Shop Za Africa Lender ---
            const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
            const shopZaUserExists = allUsers.some(u => u.id === 'shopza_lender');

            if (!shopZaUserExists) {
                const shopZaLendingPackage: LendingPackage = {
                    id: 'pkg_shopza_01',
                    lenderId: 'shopza_lender',
                    lenderName: 'Shop Za Africa Loans',
                    packageName: 'Platform Emergency Loan',
                    minAmount: 1000,
                    maxAmount: 20000,
                    interestRate: 20, // Higher interest rate
                    repaymentPeriodDays: 14,
                    description: 'Official short-term loan for urgent needs from Shop Za Africa. Subject to higher interest rates.',
                    createdAt: new Date().toISOString(),
                };

                const shopZaLender: User = {
                    id: 'shopza_lender',
                    name: 'Shop Za Africa',
                    email: 'loans@shopza.africa',
                    role: 'shylock',
                    status: 'active',
                    businessName: 'Shop Za Africa Loans',
                    image: 'https://placehold.co/100x100.png', // Using a placeholder image
                    kyc: {
                        shylockStatus: 'verified'
                    },
                    lendingPackages: [shopZaLendingPackage]
                };
                
                allUsers.push(shopZaLender);
                localStorage.setItem('users', JSON.stringify(allUsers));
            }


        } catch (error) {
            // Silently fail on localStorage access error (e.g., in private browsing)
        }
    }, []);
    
    return null; // This component doesn't render anything to the DOM.
}
