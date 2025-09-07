import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, X, Crown, Star, ExternalLink } from 'lucide-react-native';
import { useSubscription } from '@/hooks/subscription-context';
import { useTheme } from '@/hooks/theme-context';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { buyNowMonth, buyNowYear, getOfferings, purchasePackage, restorePurchases } from '@/utils/revenuecat';
import { Linking } from 'react-native';

export default function SubscriptionScreen() {
  const { colors } = useTheme();
  const {
    plans,
    subscribeToPlan,
    isLoading,
    isPremium,
    refreshSubscription,
  } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<string>('yearly');
  const [subscribing, setSubscribing] = useState<boolean>(false);

  const handleSubscribe = async (planId: string) => {
    setSubscribing(true);
    try {
      // Try RevenueCat first
      const offerings = await getOfferings();
      if (offerings && offerings.availablePackages) {
        const packageToPurchase = offerings.availablePackages.find(
          pkg => pkg.identifier === planId
        );
        
        if (packageToPurchase) {
          const result = await purchasePackage(packageToPurchase);
          if (result.success) {
            console.log('✅ Purchase successful via RevenueCat');
            // Refresh subscription state to update isPremium
            await refreshSubscription();
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)');
            }
            return;
          } else {
            console.log('❌ RevenueCat purchase failed, trying fallback');
          }
        }
      }
      
      // Fallback to local subscription
      const { error } = await subscribeToPlan(planId);
      if (error) {
        Alert.alert('Subscription Error', error);
      } else {
        console.log('✅ Purchase successful via fallback');
        // Refresh subscription state to update isPremium
        await refreshSubscription();
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };


  const handleContinue = () => {
    if (!selectedPlan) {
      Alert.alert('Please select a plan', 'You must choose a plan to continue.');
      return;
    }
    //setLoading(true);
    setTimeout(() => {
      //setLoading(false);
      if (selectedPlan === 'annual') {
        buyNowYear();
      } else {
        buyNowMonth();
      }
    }, 3000);
  };



  const handleRestore = async () => {
    setSubscribing(true);
    try {
      const result = await restorePurchases();
      if (result.success) {
        console.log('✅ Purchases restored successfully');
        // Refresh subscription state to update isPremium
        await refreshSubscription();
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)');
        }
      } else {
        Alert.alert('No Purchases Found', 'No active purchases were found to restore.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to restore purchases. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  const handlePrivacyPolicy = () => {
    const privacyUrl = 'https://interfasttracker.com/privacy-policy';
    Linking.openURL(privacyUrl).catch(() => {
      Alert.alert('Error', 'Could not open Privacy Policy');
    });
  };

  const handleTermsOfService = () => {
    const termsUrl = 'https://interfasttracker.com/terms';
    Linking.openURL(termsUrl).catch(() => {
      Alert.alert('Error', 'Could not open Terms of Service');
    });
  };

  const monthlyPlan = plans.find(p => p.id === 'monthly');
  const yearlyPlan = plans.find(p => p.id === 'yearly');
  const savings = monthlyPlan && yearlyPlan 
    ? Math.round(((monthlyPlan.price * 12 - yearlyPlan.price) / (monthlyPlan.price * 12)) * 100)
    : 20;

  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen options={{ title: 'Premium Subscription' }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen 
        options={{ 
          title: 'Premium Subscription',
          headerRight: () => (
            <TouchableOpacity onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)');
              }
            }}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[colors.primary, colors.primaryDark]}
          style={styles.header}
        >
          <Crown size={48} color={colors.white} />
          <Text style={[styles.headerTitle, { color: colors.white }]}>
            Unlock Premium Features
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.white }]}>
            Take your fasting journey to the next level
          </Text>
        </LinearGradient>



        {/* Features List */}
        <Card style={styles.featuresCard}>
          <Text style={[styles.featuresTitle, { color: colors.text }]}>
            Premium Features
          </Text>
          {plans[0]?.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Check size={20} color={colors.success} />
              <Text style={[styles.featureText, { color: colors.text }]}>
                {feature}
              </Text>
            </View>
          ))}
        </Card>

        {/* Pricing Plans */}
        <View style={styles.plansContainer}>
          <Text style={[styles.plansTitle, { color: colors.text }]}>
            Choose Your Plan
          </Text>
          
          {plans.map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={[
                styles.planCard,
                {
                  backgroundColor: colors.card,
                  borderColor: selectedPlan === plan.id ? colors.primary : colors.border,
                  borderWidth: selectedPlan === plan.id ? 2 : 1,
                },
              ]}
              onPress={() => setSelectedPlan(plan.id)}
            >
              {plan.popular && (
                <View style={[styles.popularBadge, { backgroundColor: colors.primary }]}>
                  <Text style={[styles.popularText, { color: colors.white }]}>
                    Most Popular
                  </Text>
                </View>
              )}
              
              <View style={styles.planHeader}>
                <Text style={[styles.planName, { color: colors.text }]}>
                  {plan.name}
                </Text>
                <View style={styles.priceContainer}>
                  <Text style={[styles.price, { color: colors.primary }]}>
                    ${plan.price}
                  </Text>
                  <Text style={[styles.interval, { color: colors.textSecondary }]}>
                    /{plan.interval}
                  </Text>
                </View>
              </View>
              
              {plan.interval === 'year' && (
                <Text style={[styles.savings, { color: colors.success }]}>
                  Save {savings}% vs monthly
                </Text>
              )}
              
              <View style={styles.planFeatures}>
                {plan.features.slice(0, 3).map((feature, index) => (
                  <View key={index} style={styles.planFeatureItem}>
                    <Check size={16} color={colors.success} />
                    <Text style={[styles.planFeatureText, { color: colors.textSecondary }]}>
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          ))}
        </View>

                {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Button
            title={`Subscribe to ${plans.find(p => p.id === selectedPlan)?.name || 'Pro'}`}
            onPress={() => handleContinue()}
            loading={subscribing}
            style={styles.subscribeButton}
          />

          <Button
            title="Restore Purchases"
            onPress={handleRestore}
            loading={subscribing}
            variant="outline"
            style={{ ...styles.restoreButton, borderColor: colors.primary }}
            textStyle={{ color: colors.primary }}
          />
        </View>

        {/* Legal Links */}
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

        {/* Terms */}
        <Text style={[styles.terms, { color: colors.textSecondary }]}>
          By subscribing, you agree to our Terms of Service and Privacy Policy. 
          Subscription automatically renews unless auto-renew is turned off at least 24 hours before the end of the current period. 
          You can manage your subscription in your account settings.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.9,
  },

  featuresCard: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 16,
    marginLeft: 12,
  },
  plansContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  plansTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  planCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    fontSize: 12,
    fontWeight: '600',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planName: {
    fontSize: 18,
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  interval: {
    fontSize: 16,
    marginLeft: 4,
  },
  savings: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  planFeatures: {
    gap: 8,
  },
  planFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planFeatureText: {
    fontSize: 14,
    marginLeft: 8,
  },
  actionsContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 12,
  },

  subscribeButton: {
    marginBottom: 8,
  },
  restoreButton: {
    marginBottom: 8,
  },
  legalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 16,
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
  terms: {
    fontSize: 12,
    textAlign: 'center',
    marginHorizontal: 16,
    marginBottom: 24,
    lineHeight: 18,
  },
});
