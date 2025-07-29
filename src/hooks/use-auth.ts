
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole, Notification, SellerCategory } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

type AuthState = {
  authState: AuthStatus;
  login: (userData: { 
    identifier: string; 
    password?: string; 
    name?: string; 
    role?: UserRole, 
    email?: string, 
    location?: string,
    emailRedirectTo?: string,
  }, isNewUser?: boolean) => void;
  loginWithPasskey: (passkey: string) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => void;
  toggleFollow: (targetUserId: string) => void;
  checkUser: () => void;
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = React.useState<AuthStatus>('loading');
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const checkUser = React.useCallback(async () => {
    try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
            const { data: userProfile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();
            
            if (profileError && profileError.code !== 'PGRST116') { // Ignore "No rows found" error during initial signup
                console.error('Error fetching user profile:', profileError);
                await supabase.auth.signOut();
                setUser(null);
                setAuthState('unauthenticated');
                return;
            }

            if (userProfile) {
                setUser(userProfile as User);
                setAuthState('authenticated');
            } else {
                 // Still loading profile, or it's a new user without a profile entry yet.
                 // Let's keep it loading until the auth state change triggers another check.
                 setAuthState('loading');
            }
        } else {
            setUser(null);
            setAuthState('unauthenticated');
        }
    } catch (error) {
        console.error("Error in checkUser:", error);
        setUser(null);
        setAuthState('unauthenticated');
    }
  }, [supabase]);

  React.useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN') {
             try {
                const { data: userProfile } = await supabase
                    .from('users')
                    .select('*')
                    .eq('id', session!.user.id)
                    .single();

                if (userProfile) {
                    setUser(userProfile as User);
                    setAuthState('authenticated');
                    performRedirect(userProfile as User);
                } else {
                    // This can happen briefly after signup, wait for profile creation.
                    setAuthState('loading');
                }
            } catch (error) {
                console.error('Error fetching profile on SIGNED_IN:', error);
                setAuthState('unauthenticated');
            }
        }
        if (event === 'SIGNED_OUT') {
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
  
  const performRedirect = (userToRedirect: User) => {
     if (userToRedirect.role === 'admin') {
         router.push('/dashboard/admin/overview');
    } else if (userToRedirect.role === 'seller' && !userToRedirect.sellerCategory) {
        router.push('/welcome/seller-category');
    } else if (!userToRedirect.bio && !userToRedirect.businessName && !userToRedirect.image) {
        router.push('/welcome/profile');
    } else {
        router.push('/dashboard');
    }
  };


  const loginWithPasskey = (passkey: string) => {
    if (passkey === "245224") {
        const adminUser: User = {
            id: 'admin_session',
            name: 'Admin',
            email: 'admin@platform.com',
            role: 'admin',
            status: 'active',
        };
        setUser(adminUser);
        setAuthState('authenticated');
        router.push('/dashboard/admin/overview');
    } else {
        toast({ title: 'Login Failed', description: 'Invalid passkey.', variant: 'destructive' });
    }
  };

  const login = async (userData: { 
    identifier: string; 
    password?: string; 
    name?: string; 
    role?: UserRole, 
    email?: string, 
    location?: string,
    emailRedirectTo?: string,
  }, isNewUser: boolean = false) => {
    
    if (isNewUser) {
        if (!userData.email || !userData.password || !userData.name || !userData.role) {
            toast({ title: 'Sign Up Failed', description: 'Please fill out all required fields.', variant: 'destructive' });
            return;
        }

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: userData.email,
            password: userData.password,
            options: {
                data: {
                    name: userData.name,
                    role: userData.role,
                    location: userData.location,
                },
                emailRedirectTo: userData.emailRedirectTo,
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
    if (authState === 'authenticated' && user) {
        let updateData: { [key: string]: any } = { ...newUserData };

        const camelToSnakeCase = (str: string) => str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);

        for (const key in updateData) {
            if (Object.prototype.hasOwnProperty.call(updateData, key)) {
                const snakeKey = camelToSnakeCase(key);
                if (snakeKey !== key) {
                    updateData[snakeKey] = updateData[key];
                    delete updateData[key];
                }
            }
        }
        
        if (updateData.seller_category) {
            updateData['seller_category'] = updateData.seller_category;
        }

        const { data, error } = await supabase
            .from('users')
            .update(updateData)
            .eq('id', user.id)
            .select()
            .single();

        if (error) {
            toast({ title: "Update Failed", description: error.message, variant: "destructive" });
        } else if (data) {
            setUser(data as User);
        }
    }
};


  const toggleFollow = async (targetUserId: string) => {
    if (!user) {
        toast({ title: "Login Required", description: "You must be logged in to follow users.", variant: "destructive" });
        return;
    }

    const isFollowing = user.following?.includes(targetUserId);
    const newFollowing = isFollowing 
        ? user.following?.filter(id => id !== targetUserId)
        : [...(user.following || []), targetUserId];

    const { data: updatedUser, error } = await supabase
        .from('users')
        .update({ following: newFollowing })
        .eq('id', user.id)
        .select()
        .single();
    
    if (error) {
        toast({ title: "Error", description: "Could not update your follow list.", variant: 'destructive'});
    } else {
        setUser(updatedUser as User);
        toast({ title: isFollowing ? "Unfollowed" : "Followed!", description: `Your follow status has been updated.`});
    }
  };

  const value = { authState, login, loginWithPasskey, logout, user, updateUser, toggleFollow, checkUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
