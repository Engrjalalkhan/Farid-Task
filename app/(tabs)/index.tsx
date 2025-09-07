import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { FastingTimer } from '@/components/FastingTimer';
import { WaterTracker } from '@/components/WaterTracker';
import { WeeklyProgressChart } from '@/components/WeeklyProgressChart';
import { FastingAnalytics } from '@/components/FastingAnalytics';
import { UpcomingReminders } from '@/components/UpcomingReminders';
import { useTheme } from '@/hooks/theme-context';

export default function HomeScreen() {
  const { colors } = useTheme();
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      testID="home-screen"
    >
      <View style={styles.section}>
        <FastingTimer />
      </View>
      
      <View style={styles.section}>
        <UpcomingReminders />
      </View>
      
      <View style={styles.section}>
        <WaterTracker />
      </View>
      
      <View style={styles.section}>
        <WeeklyProgressChart />
      </View>
      
      <View style={styles.section}>
        <FastingAnalytics />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingVertical: 16,
    gap: 16,
  },
  section: {
    marginBottom: 8,
  },
});