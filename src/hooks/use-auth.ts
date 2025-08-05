

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole, SellerCategory, Profile } from '@/lib/types';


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

const mergeAuthAndProfile = (authUser: any, profile: Profile | null): User => {
    return {
        id: authUser.id,
        email: authUser.email!,
        role: (authUser.user_metadata?.role as UserRole) || 'buyer',
        name: authUser.user_metadata?.name || '',
        image: authUser.user_metadata?.image || authUser.user_metadata?.avatar_url || '',
        business_name: profile?.business_name || '',
        ...authUser.user_metadata,
        ...profile,
    } as User;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = React.useState<AuthStatus>('unauthenticated');
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const checkUser = React.useCallback(async () => {
    // This function will be a no-op as we are removing backend
  }, []);
  
  React.useEffect(() => {
    // This effect will be a no-op
  }, []);


  const loginWithPasskey = (passkey: string) => {
    // No-op
  };

  const login = async (userData: any, isNewUser: boolean = false) => {
    // No-op
  };

  const logout = async () => {
    // No-op
    setUser(null);
    setAuthState('unauthenticated');
    router.push('/login');
  };
  
  const updateUser = async (newUserData: Partial<User>) => {
    // No-op
};

  const toggleFollow = async (targetUserId: string) => {
    console.warn("Follow functionality is not implemented in frontend-only mode.");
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
