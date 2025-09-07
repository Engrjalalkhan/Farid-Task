import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://piwkrptkazrhghuxpjpm.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpd2tycHRrYXpyaGdodXhwanBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMDQyMTYsImV4cCI6MjA2OTc4MDIxNn0.CuK63zRaEkyxQudUm9Lsxabkdh21gA1F93gG5UKM75I';

// Only create real client if both URL and key are properly configured
const isConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey &&
  supabaseUrl !== 'https://placeholder.supabase.co' &&
  supabaseAnonKey !== 'placeholder-key'
);

// Create a mock client for unconfigured environments
const createMockClient = () => ({
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signUp: () => Promise.resolve({ data: null, error: null }),
    signInWithPassword: () => Promise.resolve({ data: null, error: null }),
    signOut: () => Promise.resolve({ error: null }),
    resetPasswordForEmail: () => Promise.resolve({ error: null }),
  },
  from: () => ({
    select: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: null, error: { code: 'MOCK_CLIENT' } })
      })
    }),
    upsert: () => Promise.resolve({ error: { code: 'MOCK_CLIENT' } })
  })
});

export const supabase = isConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
      global: {
        headers: {
          'X-Client-Info': 'expo-app',
        },
      },
      realtime: {
        params: {
          eventsPerSecond: 2,
        },
      },
    })
  : createMockClient() as any;

// Utility function to clear all auth storage
export const clearAuthStorage = async () => {
  try {
    await AsyncStorage.removeItem('supabase.auth.token');
    await AsyncStorage.removeItem('sb-' + supabaseUrl.split('//')[1] + '-auth-token');
    console.log('Auth storage cleared successfully');
  } catch (error) {
    console.error('Error clearing auth storage:', error);
  }
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          survey_completed: boolean | null;
          survey_data: any | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          survey_completed?: boolean | null;
          survey_data?: any | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          survey_completed?: boolean | null;
          survey_data?: any | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_id: string;
          status: 'active' | 'canceled' | 'trialing' | 'past_due';
          current_period_start: string;
          current_period_end: string;
          trial_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id: string;
          status: 'active' | 'canceled' | 'trialing' | 'past_due';
          current_period_start: string;
          current_period_end: string;
          trial_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan_id?: string;
          status?: 'active' | 'canceled' | 'trialing' | 'past_due';
          current_period_start?: string;
          current_period_end?: string;
          trial_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};