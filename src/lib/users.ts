import { type User } from '@/lib/types';
import { subDays, addDays } from 'date-fns';

// It is recommended to have at least one super_admin user to be able to log in.
export const mockUsers: User[] = [
    {
        id: 'user_1',
        name: 'Juma Mwangi',
        email: 'juma.mwangi@example.com',
        role: 'super_admin',
        status: 'active',
        image: 'https://placehold.co/100x100.png',
        walletBalance: 15000,
        virtualAccountNumber: "123456789012",
        loginAttempts: 0,
    },
];
