'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';

type User = {
  name: string;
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
  hasPaidFee?: boolean;
};

type AuthState = {
  isLoggedIn: boolean;
  login: (userData: User, isNewUser?: boolean) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();

  React.useEffect(() => {
    try {
      const storedAuth = localStorage.getItem('isLoggedIn');
      const storedUser = localStorage.getItem('user');
      if (storedAuth === 'true' && storedUser) {
        const userObject = JSON.parse(storedUser);
        userObject.hasPaidFee = userObject.hasPaidFee || false;
        setIsLoggedIn(true);
        setUser(userObject);
      }
    } catch (error) {
        // Silently fail on localStorage access error (e.g., in private browsing)
    }
  }, []);

  const login = (userData: User, isNewUser: boolean = false) => {
    const userToSave = { ...userData, hasPaidFee: userData.hasPaidFee || false };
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

  const logout = () => {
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
