import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Play, Clock } from 'lucide-react-native';
import { router } from 'expo-router';

import { colors, gradients } from '@/constants/colors';
import { Card } from './Card';
import { Button } from './Button';
import { FastingProgressRing } from './FastingProgressRing';

import { useFasting } from '@/hooks/fasting-store';

import { useSubscription } from '@/hooks/subscription-context';
import { calculateProgress } from '@/utils/time';
import { FastingProtocol, fastingProtocols } from '@/constants/fasting';
import { PREMIUM_FEATURES } from '@/constants/subscription';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';

export const FastingTimer: React.FC = () => {
  const { currentSession, startFasting, endFasting, startEating, settings } = useFasting();
  const { canStartFasting, markFastingUsed } = useSubscription();
  const { isPremium, featureUsage } = useSubscription();
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [selectedProtocol, setSelectedProtocol] = useState<FastingProtocol | null>(null);
  
  // Initialize selected protocol from settings
  useEffect(() => {
    const defaultProtocol = fastingProtocols.find(p => p.id === settings.defaultProtocolId);
    if (defaultProtocol) {
      setSelectedProtocol(defaultProtocol);
    } else if (fastingProtocols.length > 0) {
      setSelectedProtocol(fastingProtocols[0]);
    }
  }, [settings.defaultProtocolId]);
  
  // Update timer
  useEffect(() => {
    if (!currentSession) {
      setTimeRemaining(0);
      setProgress(0);
      return;
    }
    
    const updateTimer = () => {
      const now = Date.now();
      const target = currentSession.targetEndTime;
      const remaining = Math.max(0, target - now);
      
      setTimeRemaining(remaining);
      setProgress(calculateProgress(currentSession.startTime, target));
    };
    
    // Update immediately
    updateTimer();
    
    // Set interval for updates
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [currentSession]);
  

  const FIRST_FASTING_KEY = 'first_fasting_done1';
  const handleStartFasting = async () => {
    if (!selectedProtocol) return;
  
    try {
      // Check if this is the first fasting session
      const firstFastingDone = await AsyncStorage.getItem(FIRST_FASTING_KEY);
  
      if (!firstFastingDone) {
        // ✅ First fasting session is free
        console.log('✅ First fasting is free');
        startFasting(selectedProtocol.id);
        await AsyncStorage.setItem(FIRST_FASTING_KEY, 'true');
        return;
      }
  
      // Check RevenueCat subscription
      const customerInfo = await Purchases.getCustomerInfo();
  
      if (typeof customerInfo.entitlements.active['Pro'] !== 'undefined') {
        // ✅ Premium user → allow fasting
        console.log('👑 Premium user → start fasting');
        startFasting(selectedProtocol.id);
      } else {
        // 🚧 Non-premium → show subscription page
        console.log('💰 Non-premium → redirect to subscription');
        router.push('/subscription');
      }
    } catch (e) {
      console.error('⚠️ Error checking subscription:', e);
      //Alert.alert('Error', 'Could not verify subscription status. Please try again.');
    }
  };


  const handleStartFasting2 = () => {
    if (selectedProtocol) {
      console.log('🔍 Fasting button pressed - Debug info:', {
        canStartFasting: canStartFasting(),
        isPremium,
        featureUsage: featureUsage['fasting_timer']
      });
      
      if (canStartFasting()) {
        // First time or premium user - allow free access
        console.log('✅ Allowing free fasting access');
        startFasting(selectedProtocol.id);
        // Mark fasting as used for non-premium users
        if (!isPremium) {
          console.log('📝 Marking fasting as used for non-premium user');
          markFastingUsed();
        }
      } else {
        // Second time for non-premium users - show subscription page
        console.log('💰 Showing subscription page for second use');
        router.push('/subscription');
      }
    }
  };
  
  const handleEndFasting = () => {
    endFasting(false);
  };
  
  const handleStartEating = () => {
    startEating();
  };
  
  const getStatusText = () => {
    if (!currentSession) {
      return 'Not fasting';
    }
    
    return currentSession.state === 'fasting' ? 'Fasting' : 'Eating window';
  };
  

  
  const renderActionButtons = () => {
    if (!currentSession) {
      return (
        <Button
          title="Start Fasting"
          onPress={handleStartFasting}
          variant="primary"
          fullWidth
          icon={<Play size={20} color="white" />}
          testID="start-fasting-button"
        />
      );
    }
    
    if (currentSession.state === 'fasting') {
      return (
        <View style={styles.buttonGroup}>
          <Button
            title="End Fast"
            onPress={handleEndFasting}
            variant="outline"
            style={styles.secondaryButton}
            testID="end-fasting-button"
          />
          <Button
            title="Start Eating"
            onPress={handleStartEating}
            variant="primary"
            style={styles.primaryButton}
            testID="start-eating-button"
          />
        </View>
      );
    }
    
    return (
      <Button
        title="End Eating Window"
        onPress={handleEndFasting}
        variant="primary"
        fullWidth
        gradientColors={gradients.warning}
        testID="end-eating-button"
      />
    );
  };
  
  return (
    <>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Clock size={20} color={colors.primary} />
            <Text style={styles.title}>{getStatusText()}</Text>
          </View>
          
          {currentSession && (
            <View style={styles.protocolBadge}>
              <Text style={styles.protocolText}>
                {fastingProtocols.find(p => p.id === currentSession.protocolId)?.name || ''}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.content}>
          <FastingProgressRing
            session={currentSession}
            timeRemaining={timeRemaining}
            progress={progress}
          />
          
          {!currentSession && selectedProtocol && (
            <View style={styles.protocolSelector}>
              <Text style={styles.protocolSelectorText}>
                {selectedProtocol.name} - {selectedProtocol.description}
              </Text>
            </View>
          )}
          
          {renderActionButtons()}
        </View>
      </Card>
      

    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  protocolBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: `${colors.primary}20`,
    borderRadius: 16,
  },
  protocolText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  content: {
    alignItems: 'center',
    gap: 20,
  },

  protocolSelector: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.card,
    borderRadius: 8,
    marginBottom: 8,
  },
  protocolSelectorText: {
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    flex: 1,
  },
  secondaryButton: {
    flex: 1,
  },
});