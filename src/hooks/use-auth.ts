
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole } from '@/lib/types';
import { isAfter } from 'date-fns';

type AuthState = {
  isLoggedIn: boolean;
  login: (userData: { identifier: string; password?: string; name?: string; role?: UserRole, email?: string }, isNewUser?: boolean) => void;
  loginWithPasskey: (passkey: string) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

const getUsersFromStorage = (): User[] => {
    if (typeof window === 'undefined') return [];
    try {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    } catch (error) {
        return [];
    }
}

const setUsersInStorage = (users: User[]) => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem('users', JSON.stringify(users));
        // Dispatch a storage event to notify other tabs
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'users',
            newValue: JSON.stringify(users),
        }));
    } catch (error) {
        console.warn('Error writing users to localStorage', error);
    }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    const checkUser = () => {
        try {
            const storedAuth = localStorage.getItem('isLoggedIn');
            const storedUser = localStorage.getItem('currentUser');
            if (storedAuth === 'true' && storedUser) {
                const userObject = JSON.parse(storedUser);
                 if (userObject.role) { // A simple check to see if it's a user object
                    setIsLoggedIn(true);
                    setUser(userObject);
                }
            } else {
                setIsLoggedIn(false);
                setUser(null);
            }
        } catch (error) {
            // Silently fail on localStorage access error (e.g., in private browsing)
        }
    };
    
    checkUser();
    
    // Listen for storage changes from other tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'isLoggedIn' || event.key === 'currentUser' || event.key === 'users') {
        checkUser();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };

  }, []);

  const performLogin = (userToLogin: User, isNew: boolean = false) => {
    // 1. Update state
    setUser(userToLogin);
    setIsLoggedIn(true);

    // 2. Update localStorage
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('currentUser', JSON.stringify(userToLogin));
    
    // 3. Update the master user list in storage IF it's not a generic admin user
    if (userToLogin.id !== 'admin_session') {
      const users = getUsersFromStorage();
      const userExists = users.some(u => u.id === userToLogin.id);
      if(userExists) {
          const updatedUsers = users.map(u => u.id === userToLogin.id ? userToLogin : u);
          setUsersInStorage(updatedUsers);
      } else {
          setUsersInStorage([...users, userToLogin]);
      }
    }
    
    // 4. Redirect
    if (userToLogin.role === 'admin') {
         router.push('/dashboard/admin/overview');
    } else if (isNew) {
        if (userToLogin.role === 'seller') {
            router.push('/welcome/seller-category');
        } else {
            router.push('/welcome/profile');
        }
    } else {
        router.push('/dashboard');
    }
  };

  const loginWithPasskey = (passkey: string) => {
    if (passkey === "245224") {
        const adminUser: User = {
            id: 'admin_session', // Use a temporary ID for the session
            name: 'Admin',
            email: 'admin@platform.com',
            role: 'admin',
            status: 'active',
        };
        performLogin(adminUser);
    } else {
        toast({ title: 'Login Failed', description: 'Invalid passkey.', variant: 'destructive' });
    }
  };

  const login = (userData: { identifier: string; password?: string; name?: string; role?: UserRole, email?: string }, isNewUser: boolean = false) => {
    const users = getUsersFromStorage();
    
    if (isNewUser) {
        if (!userData.email) {
            toast({ title: 'Sign Up Failed', description: 'Email is required for new users.', variant: 'destructive' });
            return;
        }
        let existingUser = users.find(u => u.email && u.email.toLowerCase() === userData.email!.toLowerCase());
        if (existingUser) {
            toast({ title: 'Sign Up Failed', description: 'An account with this email already exists.', variant: 'destructive' });
            return;
        }
        
        const isAdminSignup = userData.role?.includes('admin');
        if (isAdminSignup) {
             toast({ title: 'Sign Up Failed', description: 'Cannot create admin accounts from this form.', variant: 'destructive' });
             return;
        }
        if (!userData.name || !userData.role || !userData.email) {
             toast({ title: 'Sign Up Failed', description: 'Missing name, email, or role for new user.', variant: 'destructive' });
             return;
        }

        const newUser: User = {
            id: `user_${Date.now().toString().slice(-6)}`,
            email: userData.email,
            name: userData.name,
            role: userData.role!,
            status: 'active',
            walletBalance: 0,
            virtualAccountNumber: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
            loginAttempts: 0,
        };

        performLogin(newUser, true);

    } else { // Handle Login
        const { identifier } = userData;
        
        // Find user by either email or national ID from KYC
        let existingUser = users.find(u => 
            (u.email && u.email.toLowerCase() === identifier.toLowerCase()) || 
            (u.kyc?.idType === 'national_id' && u.kyc?.idNumber === identifier)
        );

        if (!existingUser) {
            toast({ title: 'Login Failed', description: 'Invalid credentials.', variant: 'destructive' });
            return;
        }
        
        // Check if account is locked
        if (existingUser.accountLockedUntil && isAfter(new Date(existingUser.accountLockedUntil), new Date())) {
            toast({
                title: 'Account Locked',
                description: `Your account is temporarily locked due to too many failed login attempts. Please try again later.`,
                variant: 'destructive',
                duration: 10000,
            });
            return;
        }

        // --- Simulate Password Check ---
        // For demo, we just check if a password was provided.
        if (!userData.password) {
            const newAttempts = (existingUser.loginAttempts || 0) + 1;
            let updatedUser: User = { ...existingUser, loginAttempts: newAttempts };

            if (newAttempts >= 3) {
                const lockedUntil = new Date();
                lockedUntil.setHours(lockedUntil.getHours() + 24);
                updatedUser = { ...updatedUser, accountLockedUntil: lockedUntil.toISOString() };
                toast({
                    title: 'Account Locked',
                    description: `Your account has been locked for 24 hours due to too many failed login attempts.`,
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Login Failed',
                    description: `Invalid password. You have ${3 - newAttempts} attempts remaining.`,
                    variant: 'destructive',
                });
            }

            const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
            setUsersInStorage(updatedUsers);
            return;
        }
        // --- End of Simulated Password Check ---


        if (existingUser.status === 'frozen') {
            toast({
                title: 'Account Suspended',
                description: 'Your account has been suspended by an administrator. Please contact support.',
                variant: 'destructive',
            });
            return;
        }
        
        // On successful login, reset attempts and lock status
        const mockIp = `192.168.1.${Math.floor(Math.random() * 254) + 1}`;
        const finalUser = { ...existingUser, loginAttempts: 0, accountLockedUntil: undefined, lastIpAddress: mockIp };
        performLogin(finalUser);
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    try {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
    } catch(error) {
        // Silently fail on localStorage access error
    }
    router.push('/login');
  };
  
  const updateUser = (newUserData: Partial<User>) => {
    if (isLoggedIn && user) {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser);
      try {
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
        // Don't update the master users list if it's a generic admin session
        if (user.id === 'admin_session') return;

        const users = getUsersFromStorage();
        const userIndex = users.findIndex(u => u.id === updatedUser.id);
        if (userIndex > -1) {
            users[userIndex] = updatedUser;
            setUsersInStorage(users);
        }
      } catch (error) {
        // Silently fail on localStorage access error
      }
    }
  };

  const value = { isLoggedIn, login, loginWithPasskey, logout, user, updateUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
