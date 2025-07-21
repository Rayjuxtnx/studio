import { type User } from '@/lib/types';
import { subDays, addDays } from 'date-fns';

// It is recommended to have at least one super_admin user to be able to log in.
export const mockUsers: User[] = [
    {
        id: 'user_1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'super_admin',
        passkey: '123456',
        status: 'active',
        image: 'https://placehold.co/100x100.png',
        walletBalance: 0,
        virtualAccountNumber: "123456789012",
        loginAttempts: 0,
    }
];
