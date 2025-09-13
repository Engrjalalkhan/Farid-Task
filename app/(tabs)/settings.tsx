import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { User, Droplets, Clock, Moon, Sun, LogOut, Crown, Star } from 'lucide-react-native';
import { router } from 'expo-router';

import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { useFasting } from '@/hooks/fasting-store';
import { useTheme } from '@/hooks/theme-context';
import { useAuth } from '@/hooks/auth-context';
import { useSubscription } from '@/hooks/subscription-context';
import { fastingProtocols } from '@/constants/fasting';

export default function SettingsScreen() {
  const { settings, updateSettings } = useFasting();
  const { colors, toggleTheme, isDark } = useTheme();
  const { signOut, user, deleteAccount } = useAuth();
  const { isPremium, isTrialing, trialDaysLeft, subscription } = useSubscription();
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  
  const handleToggleNotifications = () => {
    updateSettings({ notifications: !settings.notifications });
  };
  
  const handleChangeProtocol = (protocolId: string) => {
    updateSettings({ defaultProtocolId: protocolId });
  };
  
  const handleChangeWaterGoal = (amount: number) => {
    updateSettings({ dailyWaterGoal: amount });
  };
  
  const handleChangeWeightUnit = (unit: 'kg' | 'lb') => {
    updateSettings({ weightUnit: unit });
  };
  
  const handleSignOut = () => {
    setIsSigningOut(true);
    
    // Show alert after a brief moment to display the loader
    setTimeout(() => {
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out?',
        [
          { 
            text: 'Cancel', 
            style: 'cancel',
            onPress: () => setIsSigningOut(false)
          },
          {
            text: 'Yes',
            style: 'destructive',
            onPress: async () => {
              const { error } = await signOut();
              if (error) {
                Alert.alert('Error', 'Failed to sign out');
                setIsSigningOut(false);
              } else {
                // Navigate to login screen after successful sign out
                router.replace('/login');
              }
            },
          },
        ]
      );
    }, 300); // Small delay to show the loader
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeletingAccount(true);
            try {
              const { error } = await deleteAccount();
              if (error) {
                Alert.alert('Error', 'Failed to delete account');
              } else {
                // Account deleted successfully, user will be automatically signed out and redirected to login
                router.replace('/login');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete account');
            } finally {
              setIsDeletingAccount(false);
            }
          },
        },
      ]
    );
  };
  
  const renderProtocolItem = (protocol: any) => {
    const isSelected = settings.defaultProtocolId === protocol.id;
    
    return (
      <TouchableOpacity
        key={protocol.id}
        style={[
          {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 12,
            borderRadius: 8,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
          },
          isSelected && {
            borderColor: colors.primary,
            backgroundColor: `${colors.primary}10`,
          }
        ]}
        onPress={() => handleChangeProtocol(protocol.id)}
        testID={`protocol-${protocol.id}`}
      >
        <View style={styles.selectItemContent}>
          <Text style={[
            {
              fontSize: 16,
              fontWeight: '600' as const,
              color: colors.text,
              marginBottom: 4,
            },
            isSelected && { color: colors.primary }
          ]}>
            {protocol.name}
          </Text>
          <Text style={[
            {
              fontSize: 14,
              color: colors.textSecondary,
            },
            isSelected && { color: colors.primary }
          ]}>
            {protocol.description}
          </Text>
        </View>
        
        {isSelected && (
          <View style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.primary,
          }} />
        )}
      </TouchableOpacity>
    );
  };
  
  const waterGoalOptions = [1000, 1500, 2000, 2500, 3000];
  
  const renderWaterGoalItem = (amount: number) => {
    const isSelected = settings.dailyWaterGoal === amount;
    
    return (
      <TouchableOpacity
        key={amount}
        style={[
          {
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 8,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.border,
          },
          isSelected && {
            borderColor: colors.info,
            backgroundColor: `${colors.info}10`,
          }
        ]}
        onPress={() => handleChangeWaterGoal(amount)}
        testID={`water-goal-${amount}`}
      >
        <Text style={[
          {
            fontSize: 14,
            fontWeight: '500' as const,
            color: colors.text,
          },
          isSelected && { color: colors.info }
        ]}>
          {amount} ml
        </Text>
      </TouchableOpacity>
    );
  };
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      testID="settings-screen"
    >
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <User size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
        </View>
        
        <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
          <View style={styles.settingLabelContainer}>
            {isDark ? (
              <Moon size={18} color={colors.textSecondary} />
            ) : (
              <Sun size={18} color={colors.textSecondary} />
            )}
            <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primaryLight }}
            thumbColor={isDark ? colors.primary : '#f4f3f4'}
            testID="dark-mode-switch"
          />
        </View>
        
        <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Weight Unit</Text>
          <View style={{
            flexDirection: 'row',
            borderRadius: 8,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <TouchableOpacity
              style={[
                {
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  backgroundColor: colors.background,
                },
                settings.weightUnit === 'kg' && {
                  backgroundColor: colors.primary,
                }
              ]}
              onPress={() => handleChangeWeightUnit('kg')}
              testID="weight-unit-kg"
            >
              <Text style={[
                {
                  fontSize: 14,
                  fontWeight: '500' as const,
                  color: colors.text,
                },
                settings.weightUnit === 'kg' && { color: 'white' }
              ]}>
                kg
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                {
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  backgroundColor: colors.background,
                },
                settings.weightUnit === 'lb' && {
                  backgroundColor: colors.primary,
                }
              ]}
              onPress={() => handleChangeWeightUnit('lb')}
              testID="weight-unit-lb"
            >
              <Text style={[
                {
                  fontSize: 14,
                  fontWeight: '500' as const,
                  color: colors.text,
                },
                settings.weightUnit === 'lb' && { color: 'white' }
              ]}>
                lb
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={[styles.settingItem, { borderBottomColor: colors.border }]}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>Notifications</Text>
          <Switch
            value={settings.notifications}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: colors.border, true: colors.primaryLight }}
            thumbColor={settings.notifications ? colors.primary : '#f4f3f4'}
            testID="notifications-switch"
          />
        </View>
      </Card>
      
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Clock size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Default Fasting Protocol</Text>
        </View>
        
        <View style={styles.protocolList}>
          {fastingProtocols.map(renderProtocolItem)}
        </View>
      </Card>
      
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Droplets size={20} color={colors.info} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Water Goal</Text>
        </View>
        
        <View style={styles.waterGoalList}>
          {waterGoalOptions.map(renderWaterGoalItem)}
        </View>
      </Card>
      
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Crown size={20} color={colors.warning} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Premium</Text>
        </View>
        
        {isPremium ? (
          <View>
            <View style={styles.premiumStatus}>
              <View style={styles.premiumBadge}>
                <Star size={16} color={colors.warning} />
                <Text style={[styles.premiumText, { color: colors.text }]}>
                  {isTrialing ? `Free Trial - ${trialDaysLeft} days left` : 'Premium Active'}
                </Text>
              </View>
              {subscription && (
                <Text style={[styles.subscriptionDetails, { color: colors.textSecondary }]}>
                  {subscription.plan_id === 'yearly' ? 'Yearly Plan' : 'Monthly Plan'}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={[styles.premiumButton, { borderColor: colors.border }]}
              onPress={() => router.push('/subscription')}
            >
                              <Text style={[styles.premiumButtonText, { color: colors.text }]}>
                  Manage Subscription
                </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={[styles.premiumDescription, { color: colors.textSecondary }]}>
              Unlock advanced analytics, unlimited fasting protocols, and premium features.
            </Text>
            <TouchableOpacity
              style={[styles.premiumButton, { backgroundColor: colors.primary }]}
              onPress={() => router.push('/subscription')}
            >
              <Crown size={18} color={colors.white} />
                              <Text style={[styles.premiumButtonText, { color: colors.white }]}>
                  Upgrade to Premium
                </Text>
            </TouchableOpacity>
          </View>
        )}
      </Card>
      
       <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <User size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Account</Text>
        </View>
        
        <View style={styles.accountInfo}>
          <Text style={[styles.accountLabel, { color: colors.textSecondary }]}>Email</Text>
          <Text style={[styles.accountValue, { color: colors.text }]}>{user?.email}</Text>
        </View>
        
        <Button
          title={isSigningOut ? "Signing Out..." : "Sign Out"}
          onPress={handleSignOut}
          variant="outline"
          style={styles.signOutButton}
          disabled={isSigningOut}
          loading={isSigningOut}
          testID="sign-out-button"
        />
        
        <Button
          title={isDeletingAccount ? "Deleting..." : "Delete Account"}
          onPress={handleDeleteAccount}
          variant="outline"
          style={styles.deleteAccountButton}
          disabled={isDeletingAccount}
          loading={isDeletingAccount}
          testID="delete-account-button"
        />
      </Card> 
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  protocolList: {
    gap: 12,
  },
  selectItemContent: {
    flex: 1,
  },
  waterGoalList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  accountInfo: {
    marginBottom: 16,
  },
  accountLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  accountValue: {
    fontSize: 16,
    fontWeight: '500' as const,
  },
  signOutButton: {
    borderColor: '#ef4444',
  },
  deleteAccountButton: {
    borderColor: '#dc2626',
    backgroundColor: '#fef2f2',
    marginTop: 8,
  },
  premiumStatus: {
    marginBottom: 16,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  premiumText: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  subscriptionDetails: {
    fontSize: 14,
    marginLeft: 24,
  },
  premiumDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  premiumButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
});