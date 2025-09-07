import { useState } from 'react';
import { useSubscription } from '@/hooks/subscription-context';
import { PREMIUM_FEATURES } from '@/constants/subscription';
import { router } from 'expo-router';

export const usePremium = () => {
  const { checkPremiumAccess, canUseFeature, markFeatureUsed } = useSubscription();
  const [gateVisible, setGateVisible] = useState<boolean>(false);
  const [gateFeature, setGateFeature] = useState<string>('');
  const [gateDescription, setGateDescription] = useState<string>('');
  const [gateFeatureKey, setGateFeatureKey] = useState<string>('');

  const requirePremium = (feature: string, featureKey: string, description?: string) => {
    // If user has premium access, allow immediately
    if (checkPremiumAccess()) {
      return true;
    }
    
    // If user can still use this feature (hasn't used their one-time trial), allow it
    if (canUseFeature(featureKey)) {
      markFeatureUsed(featureKey);
      return true;
    }
    
    // Show premium gate if feature has been used and user doesn't have premium
    setGateFeature(feature);
    setGateFeatureKey(featureKey);
    setGateDescription(description || '');
    setGateVisible(true);
    return false;
  };

  const closeGate = () => {
    setGateVisible(false);
    setGateFeature('');
    setGateFeatureKey('');
    setGateDescription('');
  };

  const checkFeature = (featureKey: keyof typeof PREMIUM_FEATURES) => {
    return checkPremiumAccess() || canUseFeature(featureKey);
  };

  const tryFeature = (feature: string, featureKey: string, description?: string, onSuccess?: () => void) => {
    if (requirePremium(feature, featureKey, description)) {
      onSuccess?.();
    }
  };

  const goToSubscription = () => {
    closeGate();
    router.push('/subscription');
  };

  return {
    requirePremium,
    checkFeature,
    tryFeature,
    gateVisible,
    gateFeature,
    gateFeatureKey,
    gateDescription,
    closeGate,
    goToSubscription,
    isPremium: checkPremiumAccess(),
    canUseFeature,
  };
}