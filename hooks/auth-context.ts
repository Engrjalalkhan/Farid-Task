import { Session, User, AuthChangeEvent } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import createContextHook from '@nkzw/create-context-hook';
import { supabase, clearAuthStorage } from '@/lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any; needsSurvey?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;

  signOut: () => Promise<{ error: any }>;
  resetPassword: (email: string) => Promise<{ error: any }>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  // Check if Supabase is properly configured
  const isSupabaseConfigured = Boolean(
    process.env.EXPO_PUBLIC_SUPABASE_URL && 
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.EXPO_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-key'
  );

  // Initialize with mock user if Supabase is not configured
  const initializeMockUser = () => {
    if (!isSupabaseConfigured) {
      const mockUser: User = {
        id: 'demo-user-123',
        email: 'demo@example.com',
        aud: 'authenticated',
        created_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: { full_name: 'Demo User' },
        role: 'authenticated',
        updated_at: new Date().toISOString(),
        email_confirmed_at: new Date().toISOString(),
        last_sign_in_at: new Date().toISOString(),
        phone: undefined,
        phone_confirmed_at: undefined,
        confirmation_sent_at: undefined,
        confirmed_at: new Date().toISOString(),
        recovery_sent_at: undefined,
        new_email: undefined,
        email_change_sent_at: undefined,
        new_phone: undefined,
        invited_at: undefined,
        action_link: undefined,
        is_sso_user: false,
        factors: undefined
      };
      
      const mockSession: Session = {
        user: mockUser,
        access_token: 'demo-token',
        refresh_token: 'demo-refresh',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: 'bearer'
      };
      
      return { user: mockUser, session: mockSession };
    }
    return { user: null, session: null };
  };

  const { user: initialUser, session: initialSession } = initializeMockUser();
  const [user, setUser] = useState<User | null>(initialUser);
  const [session, setSession] = useState<Session | null>(initialSession);
  const [loading, setLoading] = useState<boolean>(!isSupabaseConfigured ? false : true);



  useEffect(() => {
    // If Supabase is not configured, we already have mock user initialized
    if (!isSupabaseConfigured) {
      console.log('Supabase not configured, using demo mode');
      return;
    }

    // Initialize auth without blocking
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.log('Error getting session:', error.message);
          // Clear any invalid stored session
          if (error.message.includes('Invalid Refresh Token') || error.message.includes('refresh_token_not_found')) {
            console.log('Clearing invalid session data');
            await clearAuthStorage();
            await supabase.auth.signOut();
          }
        }
        
        setSession(session);
        setUser(session?.user ?? null);
      } catch (error) {
        console.log('Auth initialization error:', error instanceof Error ? error.message : String(error));
        // Don't fail completely on network errors - just set to null state
        setSession(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    // Run initialization without awaiting
    initializeAuth();

    // Listen for auth changes with error handling
    let subscription: { unsubscribe: () => void } | null = null;
    
    try {
      const { data } = supabase.auth.onAuthStateChange(
        async (event: AuthChangeEvent, session: Session | null) => {
          console.log('Auth state changed:', event, session?.user?.email);
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);

          // Create or update profile when user signs in
          if (event === 'SIGNED_IN' && session?.user) {
            try {
              const { error } = await supabase
                .from('profiles')
                .upsert({
                  id: session.user.id,
                  email: session.user.email!,
                  full_name: session.user.user_metadata?.full_name || null,
                  updated_at: new Date().toISOString(),
                }, {
                  onConflict: 'id'
                });
              
              if (error && error.code !== '42P01' && error.code !== 'MOCK_CLIENT') {
                console.log('Error creating/updating profile:', error.message);
              }
            } catch (error) {
              console.log('Profile update error:', error instanceof Error ? error.message : String(error));
            }
          }
        }
      );
      subscription = data.subscription;
    } catch (error) {
      console.log('Error setting up auth listener:', error instanceof Error ? error.message : String(error));
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [isSupabaseConfigured]);

  const signUp = async (email: string, password: string, fullName?: string): Promise<{ error: any; needsSurvey?: boolean }> => {
    if (!isSupabaseConfigured) {
      console.log('Demo mode: Simulating signup');
      return { error: null, needsSurvey: true };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName?.trim(),
          },
        },
      });
      
      // If signup is successful and user is immediately signed in (no email confirmation required)
      const needsSurvey = Boolean(!error && data.user && data.session);
      
      return { error, needsSurvey };
    } catch (error) {
      console.log('Signup network error:', error instanceof Error ? error.message : String(error));
      return { error: { message: 'Network error during signup. Please check your connection.' } };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      console.log('Demo mode: Simulating signin');
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      return { error };
    } catch (error) {
      console.log('Signin network error:', error instanceof Error ? error.message : String(error));
      return { error: { message: 'Network error during signin. Please check your connection.' } };
    }
  };



  const signOut = async () => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.signOut();
      }
      // Clear local state regardless of API response
      setSession(null);
      setUser(null);
      return { error: null };
    } catch (error) {
      console.error('Error during sign out:', error);
      // Still clear local state even if API call fails
      setSession(null);
      setUser(null);
      return { error };
    }
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured) {
      console.log('Demo mode: Simulating password reset');
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      return { error };
    } catch (error) {
      console.log('Password reset network error:', error instanceof Error ? error.message : String(error));
      return { error: { message: 'Network error during password reset. Please check your connection.' } };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,

    signOut,
    resetPassword,
  };
});