import { type User } from '@/lib/types';

// The initial user list is empty. Users will be added via the signup form.
// The admin account is no longer needed here as it is created on-the-fly via passkey login.
export const mockUsers: User[] = [];
