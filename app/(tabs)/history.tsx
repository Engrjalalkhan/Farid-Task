import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/theme-context';
import { FastingHistory } from '@/components/FastingHistory';
import { FastingAnalytics } from '@/components/FastingAnalytics';
import { WeeklyProgressChart } from '@/components/WeeklyProgressChart';

export default function HistoryScreen() {
  const { colors } = useTheme();
  
  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      testID="history-screen"
    >
      <View style={styles.section}>
        <WeeklyProgressChart />
      </View>
      
      <View style={styles.section}>
        <FastingAnalytics />
      </View>
      
      <View style={styles.section}>
        <FastingHistory />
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