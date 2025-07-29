
'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useLoading } from '@/hooks/use-loading';
import type { User, LendingPackage } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

export function AppInitializer() {
    const pathname = usePathname();
    const { stopLoading } = useLoading();
    const supabase = createClient();
    
    React.useEffect(() => {
        stopLoading();
    }, [pathname, stopLoading]);

    React.useEffect(() => {
        const createOfficialLender = async () => {
             try {
                // --- Create Official Shop Za Africa Lender ---
                const { data: existingUser, error } = await supabase
                    .from('users')
                    .select('id')
                    .eq('id', 'shopza_lender')
                    .maybeSingle();

                if (error && error.code !== 'PGRST116') { // Ignore "No rows found" error
                    throw error;
                }

                if (!existingUser) {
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

                    const shopZaLender: Omit<User, 'id'> = {
                        name: 'Shop Za Africa',
                        email: 'loans@shopza.africa',
                        role: 'shylock',
                        status: 'active',
                        business_name: 'Shop Za Africa Loans',
                        image: '/logo.svg', 
                        kyc: {
                            shylockStatus: 'verified'
                        },
                        lending_packages: [shopZaLendingPackage]
                    };
                    
                    const { error: insertError } = await supabase.from('users').insert([{ id: 'shopza_lender', ...shopZaLender }]);
                    if (insertError) throw insertError;

                    console.log('Official Shop Za Africa lender created.');
                }
            } catch (error) {
                console.error("Error creating official lender:", error);
            }
        };

        createOfficialLender();
    }, [supabase]);
    
    return null; // This component doesn't render anything to the DOM.
}
