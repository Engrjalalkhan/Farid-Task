import { SubscriptionPlan } from '@/types/subscription';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'monthly',
    name: 'Monthly Premium',
    price: 4.99,
    interval: 'month',
    features: [
      'Unlimited fasting sessions',
      'Advanced analytics & insights',
      'Custom fasting schedules',
      'Weight tracking & trends',
      'Smart reminders'
    ]
  },
  {
    id: 'yearly',
    name: 'Yearly Premium',
    price: 49.99, // 20% off (4.99 * 12 * 0.8)
    interval: 'year',
    popular: true,
    features: [
      'Unlimited fasting sessions',
      'Advanced analytics & insights',
      'Custom fasting schedules',
      'Weight tracking & trends',
      'Smart reminders',
      '20% savings vs monthly'
    ]
  }
];

export const FREE_TRIAL_DAYS = 7;

export const PREMIUM_FEATURES = {
  FASTING_TIMER: 'fasting_timer',
  UNLIMITED_SESSIONS: 'unlimited_sessions',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  CUSTOM_SCHEDULES: 'custom_schedules',
  WEIGHT_TRACKING: 'weight_tracking',
  SMART_REMINDERS: 'smart_reminders',
  EXPORT_DATA: 'export_data',
  WATER_TRACKER: 'water_tracker',
  PROGRESS_CHARTS: 'progress_charts',
  FASTING_HISTORY: 'fasting_history'
} as const;