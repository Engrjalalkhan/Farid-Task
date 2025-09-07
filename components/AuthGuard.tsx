import React, { useEffect, useState, useCallback } from 'react';
import { router, usePathname } from 'expo-router';
import { useAuth } from '@/hooks/auth-context';
import { supabase } from '@/lib/supabase';

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { user, loading } = useAuth();
  const [surveyCompleted, setSurveyCompleted] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);
  const pathname = usePathname();

  // Check if Supabase is properly configured
  const isSupabaseConfigured = Boolean(
    process.env.EXPO_PUBLIC_SUPABASE_URL && 
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.EXPO_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-key'
  );

  // Set mounted flag after component mounts
  useEffect(() => {
    setMounted(true);
  }, []);

  const checkUserProfile = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('survey_completed')
        .eq('id', user.id)
        .single();

      if (!error && data) {
        setSurveyCompleted(data.survey_completed || false);
      } else if (error && error.code !== 'MOCK_CLIENT') {
        console.log('Profile check error:', error.message);
      }
    } catch (error) {
      console.log('Profile check network error:', error instanceof Error ? error.message : String(error));
    }
  }, [user, isSupabaseConfigured]);

  useEffect(() => {
    // Only navigate after component is mounted
    if (!mounted) return;
    
    // Only redirect to login if Supabase is configured and no user after loading
    if (!loading && !user && isSupabaseConfigured) {
      // Use setTimeout to ensure navigation happens after render
      setTimeout(() => {
        router.replace('/login');
      }, 0);
      return;
    }

    // Check profile in background without blocking
    if (user) {
      checkUserProfile();
    }
  }, [mounted, user, loading, checkUserProfile, isSupabaseConfigured]);

  useEffect(() => {
    // Only navigate after component is mounted
    if (!mounted) return;
    
    // Only redirect to survey if user exists, Supabase is configured, and survey not completed
    if (user && isSupabaseConfigured && !surveyCompleted) {
      // Don't redirect if already on survey or subscription pages
      if (pathname !== '/survey' && pathname !== '/subscription') {
        // Use setTimeout to ensure navigation happens after render
        setTimeout(() => {
          router.replace('/survey');
        }, 0);
      }
    }
  }, [mounted, user, surveyCompleted, pathname, isSupabaseConfigured]);

  // Always render children immediately
  return <>{children}</>;
};

