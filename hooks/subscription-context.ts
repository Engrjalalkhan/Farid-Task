import { useEffect, useState } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { initializeRevenueCat, hasPremiumAccess, getCustomerInfo, purchasePackage, restorePurchases, getOfferings } from '@/utils/revenuecat';

import { SubscriptionContextType, UserSubscription, FeatureUsage } from '@/types/subscription';
import { SUBSCRIPTION_PLANS, FREE_TRIAL_DAYS } from '@/constants/subscription';

// Generate a simple UUID v4
const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const [SubscriptionProvider, useSubscription] = createContextHook<SubscriptionContextType>(() => {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [featureUsage, setFeatureUsage] = useState<FeatureUsage>({});
  const [user, setUser] = useState<any>(null);
  const [revenueCatInitialized, setRevenueCatInitialized] = useState<boolean>(false);

  // Check if Supabase is properly configured
  const isSupabaseConfigured = process.env.EXPO_PUBLIC_SUPABASE_URL && process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  // Initialize RevenueCat
  useEffect(() => {
    const initRevenueCat = async () => {
      try {
        const success = await initializeRevenueCat(user?.id);
        setRevenueCatInitialized(success);
        
        if (success) {
          // Check for existing RevenueCat subscription
          await checkRevenueCatSubscription();
        }
      } catch (error) {
        console.error('Error initializing RevenueCat:', error);
        setRevenueCatInitialized(false);
      }
    };

    if (user) {
      initRevenueCat();
    }
  }, [user]);

  // Check RevenueCat subscription
  const checkRevenueCatSubscription = async () => {
    try {
      const hasPremium = await hasPremiumAccess();
      if (hasPremium) {
        const { customerInfo } = await getCustomerInfo();
        if (customerInfo) {
          const subscriptionData = {
            id: customerInfo.originalAppUserId,
            user_id: customerInfo.originalAppUserId,
            plan_id: 'Pro',
            status: 'active' as const,
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            trial_end: undefined,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            revenuecat_customer_info: customerInfo,
          };
          
          // Save to local storage in demo mode
          if (!isSupabaseConfigured) {
            await saveSubscriptionToLocal(subscriptionData);
            console.log('✅ RevenueCat subscription saved to local storage');
          }
          
          setSubscription(subscriptionData);
          console.log('✅ RevenueCat subscription state updated - isPremium should now be true');
          return;
        }
      }
    } catch (error) {
      console.error('Error checking RevenueCat subscription:', error);
    }
  };

  // Get user from auth context after component mounts
  useEffect(() => {
    const getUser = async () => {
      try {
        // If Supabase is not configured, create a mock user for demo purposes
        if (!isSupabaseConfigured) {
          console.log('Demo mode: Using mock user for subscription context');
          const mockUser = {
            id: 'demo-user-123',
            email: 'demo@example.com',
            user_metadata: { full_name: 'Demo User' }
          };
          setUser(mockUser);
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error('Error getting user:', error);
        setUser(null);
      }
    };
    getUser();

    // Listen for auth changes only if Supabase is configured
    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string, session: any) => {
        setUser(session?.user ?? null);
      });

      return () => subscription.unsubscribe();
    }
  }, [isSupabaseConfigured]);

  useEffect(() => {
    if (user) {
      fetchSubscription();
      loadFeatureUsage();
    } else {
      setSubscription(null);
      setFeatureUsage({});
      setIsLoading(false);
    }
  }, [user]);

  const fetchSubscription = async () => {
    if (!user) return;

    // If Supabase is not configured, only use local storage
    if (!isSupabaseConfigured) {
      console.log('Demo mode: Using local storage only for subscription');
      await fetchSubscriptionFromLocal();
      setIsLoading(false);
      return;
    }

    try {
      // Try to fetch from Supabase first
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        if (error.code === '42P01') {
          // Table doesn't exist, fall back to local storage
          console.log('Subscriptions table not found, using local storage fallback');
          await fetchSubscriptionFromLocal();
        } else if (error.code !== 'PGRST116') { // PGRST116 = no rows returned
          console.log('Error fetching subscription, using local fallback:', {
            message: error.message,
            code: error.code
          });
          // Fall back to local storage on any error
          await fetchSubscriptionFromLocal();
        } else {
          setSubscription(null);
        }
      } else if (data) {
        // Convert null to undefined for trial_end to match our TypeScript interface
        const subscriptionData = {
          ...data,
          trial_end: data.trial_end || undefined
        };
        setSubscription(subscriptionData);
      }
    } catch (error) {
      console.log('Error fetching subscription, using local fallback:', error);
      // Fall back to local storage
      await fetchSubscriptionFromLocal();
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubscriptionFromLocal = async () => {
    try {
      const stored = await AsyncStorage.getItem(`subscription_${user?.id}`);
      if (stored) {
        const subscription = JSON.parse(stored);
        // Check if subscription is still valid
        const now = new Date();
        const endDate = new Date(subscription.current_period_end);
        if (endDate > now) {
          setSubscription(subscription);
        } else {
          // Subscription expired, remove it
          await AsyncStorage.removeItem(`subscription_${user?.id}`);
          setSubscription(null);
        }
      } else {
        setSubscription(null);
      }
    } catch (error) {
      console.error('Error fetching subscription from local storage:', error);
      setSubscription(null);
    }
  };

  const saveSubscriptionToLocal = async (subscription: UserSubscription) => {
    try {
      await AsyncStorage.setItem(`subscription_${user?.id}`, JSON.stringify(subscription));
    } catch (error) {
      console.error('Error saving subscription to local storage:', error);
    }
  };

  const isPremium = subscription?.status === 'active' || subscription?.status === 'trialing';
  const isTrialing = subscription?.status === 'trialing';
  const hasUsedTrial = subscription !== null; // If they have any subscription record, they've used trial

  const trialDaysLeft = (() => {
    if (!subscription?.trial_end) return 0;
    const trialEnd = new Date(subscription.trial_end);
    const now = new Date();
    const diffTime = trialEnd.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  })();

  const startFreeTrial = async () => {
    if (!user) return { error: 'User not authenticated' };
    if (hasUsedTrial) return { error: 'Trial already used' };

    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + FREE_TRIAL_DAYS);
    const now = new Date();

    const subscriptionData = {
      id: generateUUID(),
      user_id: user.id,
      plan_id: 'trial',
      status: 'trialing' as const,
      current_period_start: now.toISOString(),
      current_period_end: trialEnd.toISOString(),
      trial_end: trialEnd.toISOString(),
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    try {
      // If Supabase is not configured, only use local storage
      if (!isSupabaseConfigured) {
        console.log('Demo mode: Using local storage only for trial');
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      }

      // Try to save to Supabase first
      const { data, error } = await supabase
        .from('subscriptions')
        .insert(subscriptionData)
        .select()
        .single();

      if (error && error.code === '42P01') {
        // Table doesn't exist, use local storage
        console.log('Subscriptions table not found, using local storage for trial');
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } else if (error) {
        console.error('Error starting trial:', JSON.stringify(error, null, 2));
        // Fall back to local storage
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } else if (data) {
        // Convert null to undefined for trial_end to match our TypeScript interface
        const subscriptionData = {
          ...data,
          trial_end: data.trial_end || undefined
        };
        setSubscription(subscriptionData);
        return { error: null };
      }
    } catch (error) {
      console.error('Error starting trial:', JSON.stringify(error, null, 2));
      // Fall back to local storage
      try {
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } catch (localError) {
        console.error('Error saving trial to local storage:', localError);
        return { error: 'Failed to start trial' };
      }
    }
    
    return { error: 'Unknown error occurred' };
  };

  const subscribeToPlan = async (planId: string) => {
    if (!user) return { error: 'User not authenticated' };

    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (!plan) return { error: 'Invalid plan' };

    // Try RevenueCat first if available
    if (revenueCatInitialized) {
      try {
        const offerings = await getOfferings();
        if (offerings?.availablePackages) {
          // Find the package that matches the plan
          const packageToPurchase = offerings.availablePackages.find(pkg => 
            pkg.identifier === planId || pkg.product.identifier === planId
          );
          
          if (packageToPurchase) {
            const result = await purchasePackage(packageToPurchase);
            if (result.success) {
              // Update subscription state
              await checkRevenueCatSubscription();
              return { error: null };
            } else {
              return { error: result.error || 'Purchase failed' };
            }
          }
        }
      } catch (error) {
        console.error('RevenueCat purchase failed, falling back to local:', error);
      }
    }

    // Fallback to local simulation
    const now = new Date();
    const periodEnd = new Date();
    if (plan.interval === 'month') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }

    const subscriptionData = {
      id: subscription?.id || generateUUID(),
      user_id: user.id,
      plan_id: planId,
      status: 'active' as const,
      current_period_start: now.toISOString(),
      current_period_end: periodEnd.toISOString(),
      trial_end: subscription?.trial_end || undefined,
      created_at: subscription?.created_at || now.toISOString(),
      updated_at: now.toISOString(),
    };

    try {
      // If Supabase is not configured, only use local storage
      if (!isSupabaseConfigured) {
        console.log('Demo mode: Using local storage only for subscription');
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      }

      let result;
      if (subscription) {
        // Update existing subscription
        result = await supabase
          .from('subscriptions')
          .update(subscriptionData)
          .eq('id', subscription.id)
          .select()
          .single();
      } else {
        // Create new subscription
        result = await supabase
          .from('subscriptions')
          .insert(subscriptionData)
          .select()
          .single();
      }

      if (result.error && result.error.code === '42P01') {
        // Table doesn't exist, use local storage
        console.log('Subscriptions table not found, using local storage for subscription');
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } else if (result.error) {
        console.error('Error subscribing to plan:', JSON.stringify(result.error, null, 2));
        // Fall back to local storage
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } else if (result.data) {
        // Convert null to undefined for trial_end to match our TypeScript interface
        const subscriptionData = {
          ...result.data,
          trial_end: result.data.trial_end || undefined
        };
        setSubscription(subscriptionData);
        return { error: null };
      }
    } catch (error) {
      console.error('Error subscribing to plan:', JSON.stringify(error, null, 2));
      // Fall back to local storage
      try {
        await saveSubscriptionToLocal(subscriptionData);
        setSubscription(subscriptionData);
        return { error: null };
      } catch (localError) {
        console.error('Error saving subscription to local storage:', localError);
        return { error: 'Failed to subscribe' };
      }
    }
    
    return { error: 'Unknown error occurred' };
  };

  const cancelSubscription = async () => {
    if (!user || !subscription) return { error: 'No active subscription' };

    const updatedSubscription = {
      ...subscription,
      status: 'canceled' as const,
      updated_at: new Date().toISOString(),
    };

    try {
      // If Supabase is not configured, only use local storage
      if (!isSupabaseConfigured) {
        console.log('Demo mode: Using local storage only for cancellation');
        await saveSubscriptionToLocal(updatedSubscription);
        setSubscription(updatedSubscription);
        return { error: null };
      }

      const { data, error } = await supabase
        .from('subscriptions')
        .update({ status: 'canceled', updated_at: updatedSubscription.updated_at })
        .eq('id', subscription.id)
        .select()
        .single();

      if (error && error.code === '42P01') {
        // Table doesn't exist, use local storage
        console.log('Subscriptions table not found, using local storage for cancellation');
        await saveSubscriptionToLocal(updatedSubscription);
        setSubscription(updatedSubscription);
        return { error: null };
      } else if (error) {
        console.error('Error canceling subscription:', JSON.stringify(error, null, 2));
        // Fall back to local storage
        await saveSubscriptionToLocal(updatedSubscription);
        setSubscription(updatedSubscription);
        return { error: null };
      } else if (data) {
        // Convert null to undefined for trial_end to match our TypeScript interface
        const subscriptionData = {
          ...data,
          trial_end: data.trial_end || undefined
        };
        setSubscription(subscriptionData);
        return { error: null };
      }
    } catch (error) {
      console.error('Error canceling subscription:', JSON.stringify(error, null, 2));
      // Fall back to local storage
      try {
        await saveSubscriptionToLocal(updatedSubscription);
        setSubscription(updatedSubscription);
        return { error: null };
      } catch (localError) {
        console.error('Error saving canceled subscription to local storage:', localError);
        return { error: 'Failed to cancel subscription' };
      }
    }
    
    return { error: 'Unknown error occurred' };
  };

  const loadFeatureUsage = async () => {
    if (!user) return;
    
    try {
      const stored = await AsyncStorage.getItem(`feature_usage_${user.id}`);
      if (stored) {
        setFeatureUsage(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading feature usage:', error);
    }
  };

  const saveFeatureUsage = async (usage: FeatureUsage) => {
    if (!user) return;
    
    try {
      await AsyncStorage.setItem(`feature_usage_${user.id}`, JSON.stringify(usage));
    } catch (error) {
      console.error('Error saving feature usage:', error);
    }
  };

  const canUseFeature = (featureKey: string): boolean => {
    // If user has premium access, they can use any feature
    if (isPremium) return true;
    
    // If feature hasn't been used yet, allow one-time trial
    return !featureUsage[featureKey]?.used;
  };

  const markFeatureUsed = (featureKey: string) => {
    if (isPremium) return; // Don't track usage for premium users
    
    const updatedUsage = {
      ...featureUsage,
      [featureKey]: {
        used: true,
        usedAt: new Date().toISOString(),
      },
    };
    
    setFeatureUsage(updatedUsage);
    saveFeatureUsage(updatedUsage);
  };

  const checkPremiumAccess = () => {
    return isPremium;
  };

  // New function to check if user can start fasting (first time free, second time paywall)
  const canStartFasting = (): boolean => {
    // If user has premium access, they can always start fasting
    if (isPremium) return true;
    
    // Check if they've used the fasting feature before
    return !featureUsage['fasting_timer']?.used;
  };

  // New function to mark fasting as used
  const markFastingUsed = () => {
    markFeatureUsed('fasting_timer');
  };

  return {
    subscription,
    isLoading,
    isPremium,
    isTrialing,
    hasUsedTrial,
    trialDaysLeft,
    featureUsage,
    plans: SUBSCRIPTION_PLANS,
    subscribeToPlan,
    cancelSubscription,
    startFreeTrial,
    checkPremiumAccess,
    canUseFeature,
    markFeatureUsed,
    canStartFasting,
    markFastingUsed,
    revenueCatInitialized,
    refreshSubscription: fetchSubscription,
  };
});