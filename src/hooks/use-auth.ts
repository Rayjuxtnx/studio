
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole, SellerCategory, Profile, Post } from '@/lib/types';
import { allUsers as placeholderUsers } from '@/lib/placeholder-data';


type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  authState: AuthStatus;
  isLoggedIn: boolean;
  login: (userData: any, isNewUser?: boolean) => void;
  loginWithPasskey: (passkey: string) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => Promise<void>;
  toggleFollow: (targetUserId: string) => void;
  checkUser: () => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = React.useState<AuthStatus>('loading');
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const checkUser = React.useCallback(async () => {
    try {
      const loggedInUser = localStorage.getItem('currentUser');
      if (loggedInUser) {
        setUser(JSON.parse(loggedInUser));
        setAuthState('authenticated');
      } else {
        setAuthState('unauthenticated');
      }
    } catch (e) {
      console.error("Auth check failed", e);
      setAuthState('unauthenticated');
    }
  }, []);
  
  React.useEffect(() => {
    checkUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginWithPasskey = (passkey: string) => {
    if (passkey === '135790') {
        const adminUser: User = {
            id: 'admin_user',
            name: 'Admin',
            email: 'admin@shopza.africa',
            role: 'admin',
            status: 'active',
            createdAt: new Date().toISOString(),
        }
        localStorage.setItem('currentUser', JSON.stringify(adminUser));
        setUser(adminUser);
        setAuthState('authenticated');
        router.push('/dashboard/admin/overview');
    } else {
        toast({ title: "Invalid Passkey", variant: "destructive"});
    }
  };

  const login = async (userData: any, isNewUser: boolean = false) => {
    try {
        let allUsers: User[] = JSON.parse(localStorage.getItem('users') || JSON.stringify(placeholderUsers));
        let currentUser: User | null = null;
        
        if (isNewUser) {
            const existingUser = allUsers.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
            if (existingUser) {
                toast({ title: "User Already Exists", description: "An account with this email already exists.", variant: "destructive" });
                return;
            }
            currentUser = {
                id: `user_${Math.floor(Math.random() * 1000000)}`,
                email: userData.email,
                name: userData.name,
                role: userData.role,
                location: userData.location,
                mobileNumber: userData.phone,
                status: 'active',
                createdAt: new Date().toISOString(),
                walletBalance: 1000,
                lendingPackages: [],
                loans: [],
                posts: [],
                notifications: [],
                following: [],
            };
            allUsers.push(currentUser);
            localStorage.setItem('users', JSON.stringify(allUsers));
        } else {
            currentUser = allUsers.find(u => u.email.toLowerCase() === userData.identifier.toLowerCase()) || null;
            if (!currentUser) {
                toast({ title: "Login Failed", description: "No user found with that email.", variant: "destructive" });
                return;
            }
        }
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        setUser(currentUser);
        setAuthState('authenticated');
        if (isNewUser) {
            router.push('/welcome/profile');
        } else {
             if (currentUser.role === 'admin') {
                router.push('/dashboard/admin/overview');
            } else {
                router.push('/dashboard');
            }
        }
    } catch (e) {
        console.error("Login/Signup failed", e);
        toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" });
    }
  };

  const logout = async () => {
    localStorage.removeItem('currentUser');
    setUser(null);
    setAuthState('unauthenticated');
    router.push('/login');
  };
  
  const updateUser = async (newUserData: Partial<User>) => {
    if (!user) return;
    try {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      
      const allUsers: User[] = JSON.parse(localStorage.getItem('users') || '[]');
      const userIndex = allUsers.findIndex(u => u.id === user.id);
      if (userIndex > -1) {
        allUsers[userIndex] = updatedUser;
        localStorage.setItem('users', JSON.stringify(allUsers));
      }

    } catch (e) {
        console.error("Failed to update user", e);
    }
};

  const toggleFollow = async (targetUserId: string) => {
    if (!user) return;
    const currentFollowing = user.following || [];
    const isFollowing = currentFollowing.includes(targetUserId);
    const newFollowing = isFollowing 
        ? currentFollowing.filter(id => id !== targetUserId)
        : [...currentFollowing, targetUserId];

    updateUser({ following: newFollowing });
  };

  const value = { authState, isLoggedIn: authState === 'authenticated', login, loginWithPasskey, logout, user, updateUser, toggleFollow, checkUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
