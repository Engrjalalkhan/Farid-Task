import { useEffect, useState } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import { 
  createUser, 
  authenticateUser, 
  createSession, 
  getCurrentSession, 
  getCurrentUser, 
  clearSession,
  updateUserProfile,
  deleteUserAccount,
  type LocalUser,
  type LocalSession 
} from '@/utils/local-auth';

interface AuthContextType {
  user: LocalUser | null;
  session: LocalSession | null;
  loading: boolean;
  isAuthenticated: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any; needsSurvey?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: any }>;
  updateProfile: (updates: Partial<Omit<LocalUser, 'id' | 'email' | 'password'>>) => Promise<{ error: any }>;
  deleteAccount: () => Promise<{ error: any }>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  // Initialize state for local authentication
  const [user, setUser] = useState<LocalUser | null>(null);
  const [session, setSession] = useState<LocalSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);



  useEffect(() => {
    // Check for existing session on app startup
    const initializeAuth = async () => {
      try {
        console.log('Checking for existing session...');
        const existingSession = await getCurrentSession();
        const existingUser = await getCurrentUser();
        
        if (existingSession && existingUser) {
          console.log('Found existing session for user:', existingUser.email);
          setSession(existingSession);
          setUser(existingUser);
        } else {
          console.log('No existing session found');
          setSession(null);
          setUser(null);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setSession(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const signUp = async (email: string, password: string, fullName?: string): Promise<{ error: any; needsSurvey?: boolean }> => {
    try {
      console.log('Creating new user:', email);
      const { user, error } = await createUser(email, password, fullName);
      
      if (error || !user) {
        return { error: { message: error || 'Failed to create user' }, needsSurvey: false };
      }

      // Create session for the new user
      const newSession = await createSession(user);
      setUser(user);
      setSession(newSession);

      console.log('Signup successful for user:', user.email);
      return { error: null, needsSurvey: true };
    } catch (error) {
      console.error('Signup error:', error);
      return { error: { message: 'Failed to create account' }, needsSurvey: false };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Attempting to sign in user:', email);
      const { user, error } = await authenticateUser(email, password);
      
      if (error || !user) {
        return { error: { message: error || 'Invalid credentials' } };
      }

      // Create session for the authenticated user
      const newSession = await createSession(user);
      setUser(user);
      setSession(newSession);

      console.log('Sign in successful for user:', user.email);
      return { error: null };
    } catch (error) {
      console.error('Signin error:', error);
      return { error: { message: 'Failed to sign in' } };
    }
  };



  const signOut = async () => {
    try {
      console.log('Signing out user...');
      await clearSession();
      setSession(null);
      setUser(null);
      console.log('Successfully signed out');
      return { error: null };
    } catch (error) {
      console.error('Error during sign out:', error);
      // Still clear local state even if clearing fails
      setSession(null);
      setUser(null);
      return { error: { message: 'Failed to sign out' } };
    }
  };

  const updateProfile = async (updates: Partial<Omit<LocalUser, 'id' | 'email' | 'password'>>) => {
    try {
      if (!user) {
        return { error: { message: 'No user logged in' } };
      }

      console.log('Updating user profile...');
      const { success, error } = await updateUserProfile(user.id, updates);
      
      if (!success || error) {
        return { error: { message: error || 'Failed to update profile' } };
      }

      // Update local user state
      setUser({ ...user, ...updates });
      console.log('Profile updated successfully');
      return { error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { error: { message: 'Failed to update profile' } };
    }
  };

  const deleteAccount = async () => {
    try {
      if (!user) {
        return { error: { message: 'No user logged in' } };
      }

      console.log('Deleting user account...');
      const { success, error } = await deleteUserAccount(user.id);
      
      if (!success || error) {
        return { error: { message: error || 'Failed to delete account' } };
      }

      // Clear local state
      setUser(null);
      setSession(null);
      console.log('Account deleted successfully');
      return { error: null };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { error: { message: 'Failed to delete account' } };
    }
  };

  return {
    user,
    session,
    loading,
    isAuthenticated: Boolean(user && session),
    signUp,
    signIn,
    signOut,
    updateProfile,
    deleteAccount,
  };
});