import React, { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/auth-context';
import { View, ActivityIndicator } from 'react-native';
import { useTheme } from '@/hooks/theme-context';

export default function IndexScreen() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();

  useEffect(() => {
    // Wait for auth state to be determined
    if (!loading) {
      if (user) {
        // User is authenticated, go to tabs
        router.replace('/(tabs)');
      } else {
        // No user, go to login
        router.replace('/login');
      }
    }
  }, [user, loading]);

  // Show loading screen while determining auth state
  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center', 
      backgroundColor: colors.background 
    }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
