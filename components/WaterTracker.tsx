import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Droplets, Plus, Minus } from 'lucide-react-native';

import { colors, gradients } from '@/constants/colors';
import { Card } from './Card';
import { Button } from './Button';
import { PremiumGate } from './PremiumGate';
import { useFasting } from '@/hooks/fasting-store';
import { usePremium } from '@/hooks/use-premium';
import { CircularProgress, ProgressText } from './CircularProgress';
import { PREMIUM_FEATURES } from '@/constants/subscription';

const WATER_AMOUNTS = [100, 250, 500];

export const WaterTracker: React.FC = () => {
  const { todayWaterIntake, settings, addWater } = useFasting();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate } = usePremium();
  const [selectedAmount, setSelectedAmount] = useState<number>(250);
  
  // Calculate progress
  const progress = Math.min(todayWaterIntake.total / settings.dailyWaterGoal, 1);
  
  const handleAddWater = () => {
    if (requirePremium('Water Tracker', PREMIUM_FEATURES.WATER_TRACKER, 'Track your daily water intake and stay hydrated during your fasting journey')) {
      addWater(selectedAmount);
    }
  };
  
  const handleIncreaseAmount = () => {
    const currentIndex = WATER_AMOUNTS.indexOf(selectedAmount);
    if (currentIndex < WATER_AMOUNTS.length - 1) {
      setSelectedAmount(WATER_AMOUNTS[currentIndex + 1]);
    }
  };
  
  const handleDecreaseAmount = () => {
    const currentIndex = WATER_AMOUNTS.indexOf(selectedAmount);
    if (currentIndex > 0) {
      setSelectedAmount(WATER_AMOUNTS[currentIndex - 1]);
    }
  };
  
  return (
    <>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Droplets size={20} color={colors.info} />
            <Text style={styles.title}>Water Intake</Text>
          </View>
        </View>
        
        <View style={styles.content}>
          <CircularProgress
            progress={progress}
            size={120}
            strokeWidth={12}
            progressColor={colors.info}
            backgroundColor={`${colors.info}20`}
            style={styles.progressCircle}
          >
            <ProgressText
              title="of daily goal"
              value={`${todayWaterIntake.total} ml`}
              valueStyle={styles.progressValue}
            />
          </CircularProgress>
          
          <View style={styles.amountSelector}>
            <TouchableOpacity 
              onPress={handleDecreaseAmount}
              disabled={WATER_AMOUNTS.indexOf(selectedAmount) === 0}
              style={[
                styles.amountButton,
                WATER_AMOUNTS.indexOf(selectedAmount) === 0 && styles.disabledButton
              ]}
              testID="decrease-water"
            >
              <Minus size={20} color={WATER_AMOUNTS.indexOf(selectedAmount) === 0 ? colors.textSecondary : colors.text} />
            </TouchableOpacity>
            
            <View style={styles.amountDisplay}>
              <Text style={styles.amountText}>{selectedAmount} ml</Text>
            </View>
            
            <TouchableOpacity 
              onPress={handleIncreaseAmount}
              disabled={WATER_AMOUNTS.indexOf(selectedAmount) === WATER_AMOUNTS.length - 1}
              style={[
                styles.amountButton,
                WATER_AMOUNTS.indexOf(selectedAmount) === WATER_AMOUNTS.length - 1 && styles.disabledButton
              ]}
              testID="increase-water"
            >
              <Plus size={20} color={WATER_AMOUNTS.indexOf(selectedAmount) === WATER_AMOUNTS.length - 1 ? colors.textSecondary : colors.text} />
            </TouchableOpacity>
          </View>
          
          <Button
            title="Add Water"
            onPress={handleAddWater}
            variant="primary"
            gradientColors={gradients.info}
            fullWidth
            testID="add-water-button"
          />
        </View>
      </Card>
      
      <PremiumGate
        visible={gateVisible}
        onClose={closeGate}
        feature={gateFeature}
        featureKey={gateFeatureKey}
        description={gateDescription}
      />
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
  content: {
    alignItems: 'center',
    gap: 20,
  },
  progressCircle: {
    marginVertical: 8,
  },
  progressValue: {
    color: colors.info,
    fontSize: 20,
  },
  amountSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
  },
  amountButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  amountDisplay: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.card,
  },
  amountText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
});