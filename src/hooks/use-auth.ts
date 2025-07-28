
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { User, UserRole, Notification } from '@/lib/types';
import { isAfter } from 'date-fns';
import { createClient } from '@/lib/supabase/client';

type AuthState = {
  isLoggedIn: boolean;
  login: (userData: { identifier: string; password?: string; name?: string; role?: UserRole, email?: string, location?: string }, isNewUser?: boolean) => void;
  loginWithPasskey: (passkey: string) => void;
  logout: () => void;
  user: User | null;
  updateUser: (newUserData: Partial<User>) => void;
  toggleFollow: (targetUserId: string) => void;
  checkUser: () => void; // Expose checkUser
};

const AuthContext = React.createContext<AuthState | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [user, setUser] = React.useState<User | null>(null);
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();

  const checkUser = React.useCallback(async () => {
    try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
            console.error('Error fetching session:', error);
            setIsLoggedIn(false);
            setUser(null);
            return;
        }
        
        if (session) {
            const { data: userProfile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (profileError || !userProfile) {
                console.error('Error fetching user profile or profile not found:', profileError);
                await supabase.auth.signOut();
                setIsLoggedIn(false);
                setUser(null);
            } else {
                setUser(userProfile as User);
                setIsLoggedIn(true);
            }
        } else {
            setIsLoggedIn(false);
            setUser(null);
        }
    } catch (error) {
        console.error('An unexpected error occurred during auth check:', error);
        setIsLoggedIn(false);
        setUser(null);
    }
  }, [supabase]);


  React.useEffect(() => {
    checkUser();
    
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        checkUser();
    });
    
    return () => {
      authListener?.subscription.unsubscribe();
    };

  }, [checkUser, supabase]);

  const performLogin = (userToLogin: User) => {
    setUser(userToLogin);
    setIsLoggedIn(true);
    
    if (userToLogin.role === 'admin') {
         router.push('/dashboard/admin/overview');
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
        setIsLoggedIn(true);
        router.push('/dashboard/admin/overview');
    } else {
        toast({ title: 'Login Failed', description: 'Invalid passkey.', variant: 'destructive' });
    }
  };

  const login = async (userData: { identifier: string; password?: string; name?: string; role?: UserRole, email?: string, location?: string }, isNewUser: boolean = false) => {
    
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
                }
            }
        });

        if (signUpError) {
            toast({ title: 'Sign Up Failed', description: signUpError.message, variant: 'destructive' });
            return;
        }
        
        // After a successful signup, Supabase sends a confirmation email.
        // The user is NOT logged in yet.
        // We should inform them and redirect them to the login page.
        toast({ 
            title: 'Account Created!', 
            description: 'Please check your email for a confirmation link to activate your account.',
            duration: 10000 // Make toast last longer
        });
        router.push('/login');


    } else {
        // --- Standard Login Flow ---
        if (!userData.identifier || !userData.password) {
            toast({ title: 'Login Failed', description: 'Please provide both email/ID and password.', variant: 'destructive' });
            return;
        }

        const { data: { user: authUser, session }, error } = await supabase.auth.signInWithPassword({
            email: userData.identifier, 
            password: userData.password,
        });

        if (error) {
            // Check for "Email not confirmed" error specifically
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

        if (session && authUser) {
            const { data: userProfile, error: profileError } = await supabase
                .from('users')
                .select('*')
                .eq('id', authUser.id)
                .single();
            
            if (profileError || !userProfile) {
                toast({ title: 'Login Failed', description: 'Could not find your user profile.', variant: 'destructive' });
                await supabase.auth.signOut();
                return;
            }

            if (userProfile.status === 'frozen') {
                setUser(userProfile as User); // Set user to show correct info on frozen page
                router.push('/account-frozen');
                await supabase.auth.signOut(); // Sign out after redirecting
                return;
            }
            
            const { from_welcome_flow } = router.query || {};
            if (from_welcome_flow) {
                router.push('/dashboard');
            } else if (userProfile.role === 'seller' && !userProfile.sellerCategory) {
                 router.push('/welcome/seller-category');
            } else if (!userProfile.bio && !userProfile.businessName && !userProfile.image) {
                router.push('/welcome/profile');
            } else {
                performLogin(userProfile as User);
            }
        }
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setUser(null);
    router.push('/');
  };
  
  const updateUser = async (newUserData: Partial<User>) => {
    if (isLoggedIn && user) {
      const { data, error } = await supabase
        .from('users')
        .update(newUserData)
        .eq('id', user.id)
        .select()
        .single();
      
      if (error) {
        toast({ title: "Update Failed", description: error.message, variant: "destructive" });
      } else if (data) {
        setUser(data as User);
        toast({ title: "Profile Updated", description: "Your information has been saved." });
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

  const value = { isLoggedIn, login, loginWithPasskey, logout, user, updateUser, toggleFollow, checkUser };

  return React.createElement(AuthContext.Provider, { value }, children);
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
