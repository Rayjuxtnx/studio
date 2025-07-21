import { type User } from '@/lib/types';

// The initial user list is empty. Users will be added via the signup form.
// The admin account is handled on-the-fly via passkey login and does not need to be in this list.
export const mockUsers: User[] = [];
