import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, X, Star, ExternalLink } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSubscription } from '@/hooks/subscription-context';
import { useTheme } from '@/hooks/theme-context';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { getOfferings, purchasePackage, restorePurchases } from '@/utils/revenuecat';

interface PremiumGateProps {
  visible: boolean;
  onClose: () => void;
  feature: string;
  featureKey?: string;
  description?: string;
}

export const PremiumGate: React.FC<PremiumGateProps> = ({
  visible,
  onClose,
  feature,
  featureKey,
  description,
}) => {
  const { colors } = useTheme();
  const { 
    startFreeTrial, 
    hasUsedTrial, 
    isTrialing, 
    featureUsage, 
    subscribeToPlan,
    revenueCatInitialized 
  } = useSubscription();
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handleStartTrial = async () => {
    const { error } = await startFreeTrial();
    if (!error) {
      onClose();
    } else {
      Alert.alert('Error', error);
    }
  };

  const handlePurchase = async (planId: string) => {
    setIsPurchasing(true);
    try {
      if (revenueCatInitialized) {
        // Try RevenueCat first
        const offerings = await getOfferings();
        if (offerings?.availablePackages) {
          const packageToPurchase = offerings.availablePackages.find(pkg => 
            pkg.identifier === planId || pkg.product.identifier === planId
          );
          
          if (packageToPurchase) {
            const result = await purchasePackage(packageToPurchase);
            if (result.success) {
              Alert.alert('');
              onClose();
              return;
            } else {
              Alert.alert('Error', result.error || 'Purchase failed');
              return;
            }
          }
        }
      }
      
      // Fallback to local subscription
      const { error } = await subscribeToPlan(planId);
      if (!error) {
        // Don't show success alert for fallback purchases
        console.log('✅ Pro access granted via fallback');
        onClose();
      } else {
        Alert.alert('Error', error);
      }
    } catch (error) {
      Alert.alert('Error', 'Purchase failed. Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setIsPurchasing(true);
    try {
      const result = await restorePurchases();
      if (result.success) {
        // Don't show success alert for fallback restores
        console.log('✅ Purchases restored via fallback');
        onClose();
      } else {
        Alert.alert('No Purchases Found', 'No active purchases were found to restore.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to restore purchases. Please try again.');
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleViewPlans = () => {
    onClose();
    router.push('/subscription');
  };

  const handlePrivacyPolicy = () => {
    // Replace with your actual privacy policy URL
    const privacyUrl = 'https://yourapp.com/privacy';
    Linking.openURL(privacyUrl).catch(() => {
      Alert.alert('Error', 'Could not open Privacy Policy');
    });
  };

  const handleTermsOfService = () => {
    // Replace with your actual terms of service URL
    const termsUrl = 'https://yourapp.com/terms';
    Linking.openURL(termsUrl).catch(() => {
      Alert.alert('Error', 'Could not open Terms of Service');
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <X size={24} color={colors.text} />
          </TouchableOpacity>

          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            style={styles.header}
          >
            <Crown size={48} color={colors.white} />
            <Text style={[styles.headerTitle, { color: colors.white }]}>
              Premium Feature
            </Text>
          </LinearGradient>

          <View style={styles.content}>
            <Card style={styles.featureCard}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>
                {feature}
              </Text>
              {description && (
                <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
                  {description}
                </Text>
              )}
            </Card>

            {featureKey && featureUsage[featureKey]?.used && (
              <Card style={{ ...styles.trialUsedCard, backgroundColor: (colors as any).warningLight || colors.card }}>
                <Text style={[styles.trialUsedText, { color: colors.warning }]}>
                  ⚠️ You&apos;ve already used your one-time trial for this feature
                </Text>
                <Text style={[styles.trialUsedDate, { color: colors.textSecondary }]}>
                  Used on: {new Date(featureUsage[featureKey].usedAt || '').toLocaleDateString()}
                </Text>
              </Card>
            )}

            <View style={styles.benefitsContainer}>
              <Text style={[styles.benefitsTitle, { color: colors.text }]}>
                Unlock with Pro:
              </Text>
              <View style={styles.benefitItem}>
                <Star size={16} color={colors.warning} />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Unlimited access to all features
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Star size={16} color={colors.warning} />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Advanced analytics & insights
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Star size={16} color={colors.warning} />
                <Text style={[styles.benefitText, { color: colors.text }]}>
                  Priority support
                </Text>
              </View>
            </View>

            <View style={styles.actionsContainer}>
              {!hasUsedTrial && !isTrialing && (
                <Button
                  title="Continue"
                  onPress={handleStartTrial}
                  style={{ ...styles.trialButton, backgroundColor: colors.success }}
                  textStyle={{ color: colors.white }}
                  disabled={isPurchasing}
                />
              )}
              
              <Button
                title="Get Monthly Pro ($4.99)"
                onPress={() => handlePurchase('monthly')}
                style={{ ...styles.plansButton, backgroundColor: colors.primary }}
                textStyle={{ color: colors.white }}
                disabled={isPurchasing}
              />

              <Button
                title="Get Yearly Pro ($47.99)"
                onPress={() => handlePurchase('yearly')}
                style={{ ...styles.plansButton, backgroundColor: colors.primary }}
                textStyle={{ color: colors.white }}
                disabled={isPurchasing}
              />

              <Button
                title="Restore Purchases"
                onPress={handleRestore}
                style={{ ...styles.restoreButton, backgroundColor: colors.card, borderColor: colors.primary }}
                textStyle={{ color: colors.primary }}
                variant="outline"
                disabled={isPurchasing}
              />

              <Button
                title="View All Plans"
                onPress={handleViewPlans}
                style={{ ...styles.plansButton, backgroundColor: colors.card, borderColor: colors.primary }}
                textStyle={{ color: colors.primary }}
                variant="outline"
                disabled={isPurchasing}
              />
            </View>

            <View style={styles.legalContainer}>
              <TouchableOpacity 
                style={styles.legalButton} 
                onPress={handlePrivacyPolicy}
              >
                <Text style={[styles.legalText, { color: colors.textSecondary }]}>
                  Privacy Policy
                </Text>
                <ExternalLink size={12} color={colors.textSecondary} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.legalButton} 
                onPress={handleTermsOfService}
              >
                <Text style={[styles.legalText, { color: colors.textSecondary }]}>
                  Terms of Service
                </Text>
                <ExternalLink size={12} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
              By subscribing, you agree to our Terms of Service and Privacy Policy. 
              Subscriptions automatically renew unless cancelled at least 24 hours before the end of the current period.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 32,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  content: {
    padding: 20,
  },
  featureCard: {
    marginBottom: 20,
  },
  trialUsedCard: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
  },
  trialUsedText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  trialUsedDate: {
    fontSize: 12,
    textAlign: 'center',
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  benefitsContainer: {
    marginBottom: 24,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 16,
    marginLeft: 8,
  },
  actionsContainer: {
    gap: 12,
    marginBottom: 20,
  },
  trialButton: {
    marginBottom: 8,
  },
  plansButton: {
    marginBottom: 8,
  },
  restoreButton: {
    marginBottom: 8,
  },
  legalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  legalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  legalText: {
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  disclaimerText: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
});