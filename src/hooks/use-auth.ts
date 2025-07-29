

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole, Notification, SellerCategory, Profile } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import type { SignUpWithPasswordCredentials, User as AuthUser } from '@supabase/supabase-js';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  authState: AuthStatus;
  isLoggedIn: boolean;
  login: (userData: Omit<SignUpWithPasswordCredentials, 'email'> & { identifier?: string, name?: string, role?: UserRole, location?: string, phone?: string }, isNewUser?: boolean) => void;
  loginWithPasskey: (passkey: string) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => Promise<void>;
  toggleFollow: (targetUserId: string) => void;
  checkUser: () => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

const mergeAuthAndProfile = (authUser: AuthUser, profile: Profile | null): User => {
    return {
        id: authUser.id,
        email: authUser.email!,
        role: (authUser.user_metadata?.role as UserRole) || 'buyer',
        name: authUser.user_metadata?.name || '',
        image: authUser.user_metadata?.avatar_url || '',
        business_name: profile?.business_name || '',
        // Add other fields from your User type, initializing from authUser or profile as needed
        ...authUser.user_metadata,
        ...profile,
    } as User;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = React.useState<AuthStatus>('loading');
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const performRedirect = (userToRedirect: User) => {
    if (userToRedirect.role === 'admin') {
        router.push('/dashboard/admin/overview');
    } else if (!userToRedirect.name) {
        // This is the most reliable check for a new profile
        router.push('/welcome/profile');
    } else if (userToRedirect.role === 'seller' && !userToRedirect.seller_category) {
        router.push('/welcome/seller-category');
    } else {
        router.push('/dashboard');
    }
  };
  
  const checkUser = React.useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
        const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single();

        if (error && error.code !== 'PGRST116') { // Ignore "No rows found" error
             console.error('Error fetching profile:', error);
             logout();
        } else {
            const appUser = mergeAuthAndProfile(session.user, profile);
            setUser(appUser);
            setAuthState('authenticated');
        }
    } else {
        setUser(null);
        setAuthState('unauthenticated');
    }
  }, [supabase]);
  
  React.useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
             if (session?.user) {
                 const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('user_id', session.user.id)
                    .single();
                const appUser = mergeAuthAndProfile(session.user, profile);
                setUser(appUser);
                setAuthState('authenticated');
                performRedirect(appUser);
             }
        } else if (event === 'USER_UPDATED') {
             if (session?.user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('user_id', session.user.id)
                    .single();
                const appUser = mergeAuthAndProfile(session.user, profile);
                setUser(appUser);
             }
        } else if (event === 'SIGNED_OUT') {
            setUser(null);
            setAuthState('unauthenticated');
            router.push('/login');
        }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const loginWithPasskey = (passkey: string) => {
    if (passkey === "245224") {
        const adminUser: User = {
            id: 'admin_session',
            name: 'Admin',
            email: 'admin@platform.com',
            role: 'admin',
            status: 'active',
        } as User;
        setUser(adminUser);
        setAuthState('authenticated');
        router.push('/dashboard/admin/overview');
    } else {
        toast({ title: 'Login Failed', description: 'Invalid passkey.', variant: 'destructive' });
    }
  };

  const login = async (userData: Omit<SignUpWithPasswordCredentials, 'email'> & { identifier?: string, name?: string, role?: UserRole, location?: string, phone?: string }, isNewUser: boolean = false) => {
    
    if (isNewUser) {
        if (!userData.email || !userData.password) {
            toast({ title: 'Sign Up Failed', description: 'Please fill out all required fields.', variant: 'destructive' });
            return;
        }

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: userData.email,
            password: userData.password,
            options: {
                data: {
                    name: userData.name, // This goes into raw_user_meta_data for the trigger
                    role: userData.role,
                    location: userData.location,
                    phone: userData.phone, // Pass phone here for the trigger as well if needed
                },
                 emailRedirectTo: `${window.location.origin}/auth/callback`
            }
        });

        if (signUpError) {
            toast({ title: 'Sign Up Failed', description: signUpError.message, variant: 'destructive' });
            return;
        }
        
        toast({ 
            title: 'Account Created!', 
            description: 'Please check your email for a confirmation link to activate your account.',
            duration: 10000
        });
        router.push('/login');

    } else {
        if (!userData.identifier || !userData.password) {
            toast({ title: 'Login Failed', description: 'Please provide both email/ID and password.', variant: 'destructive' });
            return;
        }

        const { data: { session }, error } = await supabase.auth.signInWithPassword({
            email: userData.identifier, 
            password: userData.password,
        });

        if (error) {
            if (error.message.includes("Email not confirmed")) {
                 toast({ 
                    title: 'Email Not Confirmed', 
                    description: 'Please check your inbox for the confirmation link we sent you.', 
                    variant: 'destructive',
                    duration: 10000 
                });
            } else {
                toast({ title: 'Login Failed', description: error.message, variant: 'destructive' });
            }
            return;
        }
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };
  
  const updateUser = async (newUserData: Partial<User>) => {
    if (authState !== 'authenticated' || !user) return;
    
    // Separate auth data from profile data
    const { name, image, ...profileData } = newUserData;
    const authUpdate: { data: { [key: string]: any } } = { data: {} };
    const profileUpdate: { [key: string]: any } = {};

    if (name) authUpdate.data.name = name;
    if (image) authUpdate.data.avatar_url = image;
    
    // This is a simplified assumption. For a real app, you would map `newUserData` keys
    // to their respective tables (auth.users.user_metadata or public.profiles)
    if (profileData.business_name) profileUpdate.business_name = profileData.business_name;
    // Add other profile fields here as needed
    
    // --- Update Auth User Metadata ---
    if (Object.keys(authUpdate.data).length > 0) {
        const { data: updatedAuthUser, error: authError } = await supabase.auth.updateUser(authUpdate);
        if (authError) {
            toast({ title: "Auth Update Failed", description: authError.message, variant: "destructive" });
            return; // Stop if auth update fails
        }
        if(updatedAuthUser.user) {
            // Merge updated auth data into local user state
            setUser(prev => prev ? mergeAuthAndProfile(updatedAuthUser.user!, prev) : null);
        }
    }

    // --- Update Public Profile Data ---
    if (Object.keys(profileUpdate).length > 0) {
        const { data: updatedProfile, error: profileError } = await supabase
            .from('profiles')
            .update(profileUpdate)
            .eq('user_id', user.id)
            .select()
            .single();

        if (profileError) {
            toast({ title: "Profile Update Failed", description: profileError.message, variant: "destructive" });
        } else if (updatedProfile) {
            // Merge updated profile data into local user state
            setUser(prev => prev ? mergeAuthAndProfile(prev, updatedProfile) : null);
        }
    }
};

  const toggleFollow = async (targetUserId: string) => {
    console.warn("Follow functionality is not fully implemented against the new schema yet.");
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

    