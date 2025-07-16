
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';

type AuthState = {
  isLoggedIn: boolean;
  login: (userData: { email: string; name?: string; role?: User['role'] }, isNewUser?: boolean) => void;
  logout: () => void;
  deleteCurrentUser: () => void;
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
    } catch (error) {
        console.warn('Error writing users to localStorage', error);
    }
}

const getDeletedUsersFromStorage = (): string[] => {
    if (typeof window === 'undefined') return [];
    try {
        const deletedUsers = localStorage.getItem('deletedUsers');
        return deletedUsers ? JSON.parse(deletedUsers) : [];
    } catch (error) {
        return [];
    }
};

const setDeletedUsersInStorage = (deletedUsers: string[]) => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem('deletedUsers', JSON.stringify(deletedUsers));
    } catch (error) {
        console.warn('Error writing deleted users to localStorage', error);
    }
};


export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      const storedAuth = localStorage.getItem('isLoggedIn');
      const storedUser = localStorage.getItem('currentUser');
      if (storedAuth === 'true' && storedUser) {
        const userObject = JSON.parse(storedUser);
         if (userObject.email) {
            const deletedUsers = getDeletedUsersFromStorage();
            if (!deletedUsers.includes(userObject.email.toLowerCase())) {
                setIsLoggedIn(true);
                setUser(userObject);
            } else {
                // Clean up if a deleted user is somehow still logged in
                 logout();
            }
         }
      }
    } catch (error) {
        // Silently fail on localStorage access error (e.g., in private browsing)
    }
  }, []);

  const login = (userData: { email: string; name?: string; role?: User['role'] }, isNewUser: boolean = false) => {
    const deletedUsers = getDeletedUsersFromStorage();
    if (deletedUsers.includes(userData.email.toLowerCase())) {
        toast({
            title: 'Account Deleted',
            description: 'This account has been permanently deleted and cannot be accessed or re-registered.',
            variant: 'destructive',
        });
        return;
    }
      
    const users = getUsersFromStorage();
    const existingUser = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());

    if (isNewUser) {
        if (existingUser) {
            toast({ title: 'Sign Up Failed', description: 'An account with this email already exists.', variant: 'destructive' });
            return;
        }
        if (!userData.name || !userData.role) {
             toast({ title: 'Sign Up Failed', description: 'Missing name or role for new user.', variant: 'destructive' });
             return;
        }

        const newUser: User = {
            id: `user_${Date.now().toString().slice(-6)}`,
            email: userData.email,
            name: userData.name,
            role: userData.role,
            status: 'active',
            walletBalance: 10000, // Give a starting balance
            virtualAccountNumber: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
        };

        setUsersInStorage([...users, newUser]);
        
        setUser(newUser);
        setIsLoggedIn(true);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        router.push('/welcome/profile');
    } else { // Handle Login
        if (!existingUser) {
            toast({ title: 'Login Failed', description: 'No account found with this email. Please sign up.', variant: 'destructive' });
            return;
        }

        if (existingUser.status === 'frozen') {
            toast({
                title: 'Account Suspended',
                description: 'Your account has been suspended. Please contact support.',
                variant: 'destructive',
            });
            return;
        }

        setUser(existingUser);
        setIsLoggedIn(true);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(existingUser));
        router.push('/dashboard');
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

  const deleteCurrentUser = () => {
    if (user) {
        try {
            // Add to deleted users list
            const deletedUsers = getDeletedUsersFromStorage();
            if (!deletedUsers.includes(user.email.toLowerCase())) {
                deletedUsers.push(user.email.toLowerCase());
                setDeletedUsersInStorage(deletedUsers);
            }
            
            // Remove from active users list
            const allUsers = getUsersFromStorage();
            const updatedUsers = allUsers.filter(u => u.id !== user.id);
            setUsersInStorage(updatedUsers);

        } catch (error) {
            console.warn('Error during account deletion persistence', error);
        }
    }
    // After deleting, log the user out
    logout();
  };
  
  const updateUser = (newUserData: Partial<User>) => {
    if (isLoggedIn && user) {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser);
      try {
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        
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

  const value = { isLoggedIn, login, logout, deleteCurrentUser, user, updateUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

    