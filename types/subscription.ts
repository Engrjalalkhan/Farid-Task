export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  current_period_start: string;
  current_period_end: string;
  trial_end: string | null | undefined;
  created_at: string;
  updated_at: string;
  revenuecat_customer_info?: any;
}

export interface FeatureUsage {
  [featureKey: string]: {
    used: boolean;
    usedAt?: string;
  };
}

export interface SubscriptionContextType {
  subscription: UserSubscription | null;
  isLoading: boolean;
  isPremium: boolean;
  isTrialing: boolean;
  hasUsedTrial: boolean;
  trialDaysLeft: number;
  featureUsage: FeatureUsage;
  plans: SubscriptionPlan[];
  subscribeToPlan: (planId: string) => Promise<{ error: any }>;
  cancelSubscription: () => Promise<{ error: any }>;
  startFreeTrial: () => Promise<{ error: any }>;
  checkPremiumAccess: () => boolean;
  canUseFeature: (featureKey: string) => boolean;
  markFeatureUsed: (featureKey: string) => void;
  canStartFasting: () => boolean;
  markFastingUsed: () => void;
  revenueCatInitialized: boolean;
  refreshSubscription: () => Promise<void>;
}