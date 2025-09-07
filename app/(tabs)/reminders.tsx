import React from 'react';
import { View, StyleSheet } from 'react-native';

import { FastingReminders } from '@/components/FastingReminders';
import { useTheme } from '@/hooks/theme-context';

export default function RemindersScreen() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FastingReminders />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});