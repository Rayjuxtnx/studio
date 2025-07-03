'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

type User = {
  id: string;
  name: string;
  email: string;
  image?: string;
  mobileNumber?: string;
  card?: {
    number: string;
    expiry: string;
    cvc: string;
  };
  sellerPayout?: {
    mobileMoneyNumber?: string;
    bankName?: string;
    bankAccountNumber?: string;
  };
  subscriptionEndDate?: string;
};

type AuthState = {
  isLoggedIn: boolean;
  login: (userData: Pick<User, 'name' | 'email'>, isNewUser?: boolean) => void;
  logout: (isDeletion?: boolean) => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      const storedAuth = localStorage.getItem('isLoggedIn');
      const storedUser = localStorage.getItem('user');
      if (storedAuth === 'true' && storedUser) {
        const userObject = JSON.parse(storedUser);
         if (userObject.email) {
            if (!userObject.id) {
                userObject.id = `user_${Date.now().toString().slice(-6)}`;
                localStorage.setItem('user', JSON.stringify(userObject));
            }
            setIsLoggedIn(true);
            setUser(userObject);
         }
      }
    } catch (error) {
        // Silently fail on localStorage access error (e.g., in private browsing)
    }
  }, []);

  const login = (userData: Pick<User, 'name' | 'email'>, isNewUser: boolean = false) => {
     try {
        const deletedUsersRaw = localStorage.getItem('deletedUsers');
        const deletedUsers = deletedUsersRaw ? JSON.parse(deletedUsersRaw) : [];
        
        if (deletedUsers.includes(userData.email)) {
            if (isNewUser) {
                // This is a new sign-up. Allow it and remove the email from the deleted list.
                const updatedDeletedUsers = deletedUsers.filter((email: string) => email !== userData.email);
                localStorage.setItem('deletedUsers', JSON.stringify(updatedDeletedUsers));
            } else {
                // This is a login attempt for a deleted account. Block it.
                toast({
                    title: 'Login Failed',
                    description: 'This account has been deleted. Please create a new account.',
                    variant: 'destructive',
                });
                return;
            }
        }
    } catch (error) {
        // Silently fail on localStorage access error
    }

    // For a new user, ensure we start with a clean slate.
    const userToSave: User = { 
        id: `user_${Date.now().toString().slice(-6)}`,
        name: userData.name,
        email: userData.email,
    };
    
    setIsLoggedIn(true);
    setUser(userToSave);
    try {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('user', JSON.stringify(userToSave));
    } catch (error) {
        // Silently fail on localStorage access error
    }
    if (isNewUser) {
      router.push('/welcome/profile');
    } else {
      router.push('/dashboard');
    }
  };

  const logout = (isDeletion: boolean = false) => {
    if (isDeletion) {
        try {
            // Read directly from storage to ensure we have the correct user data
            const storedUserRaw = localStorage.getItem('user');
            if (storedUserRaw) {
                const storedUser = JSON.parse(storedUserRaw);
                if (storedUser.email) {
                    const deletedUsersRaw = localStorage.getItem('deletedUsers');
                    const deletedUsers = deletedUsersRaw ? JSON.parse(deletedUsersRaw) : [];
                    if (!deletedUsers.includes(storedUser.email)) {
                        deletedUsers.push(storedUser.email);
                    }
                    localStorage.setItem('deletedUsers', JSON.stringify(deletedUsers));
                }
            }
        } catch (error) {
            // Silently fail
        }
    }

    setIsLoggedIn(false);
    setUser(null);
    try {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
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
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } catch (error) {
        // Silently fail on localStorage access error
      }
    }
  };

  const value = { isLoggedIn, login, logout, user, updateUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
