import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Bell, Clock, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';

import { useFasting } from '@/hooks/fasting-store';
import { useTheme } from '@/hooks/theme-context';
import { NotificationService } from '@/utils/notifications';
import { Card } from '@/components/Card';

export function UpcomingReminders() {
  const { reminders } = useFasting();
  const { colors } = useTheme();

  const activeReminders = reminders.filter(reminder => reminder.enabled);
  
  if (activeReminders.length === 0) {
    return null;
  }

  const getNextReminder = () => {
    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    let nextReminder = null;
    let minTimeDiff = Infinity;

    for (const reminder of activeReminders) {
      const [hours, minutes] = reminder.time.split(':').map(Number);
      const reminderTime = hours * 60 + minutes;

      for (const day of reminder.days) {
        let dayDiff = day - currentDay;
        if (dayDiff < 0) dayDiff += 7;
        
        let timeDiff = dayDiff * 24 * 60 + reminderTime - currentTime;
        if (timeDiff < 0) timeDiff += 7 * 24 * 60;

        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff;
          nextReminder = { reminder, day, timeDiff };
        }
      }
    }

    return nextReminder;
  };

  const nextReminder = getNextReminder();

  const formatTimeUntil = (minutes: number): string => {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    } else if (minutes < 24 * 60) {
      const hours = Math.floor(minutes / 60);
      const mins = Math.round(minutes % 60);
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    } else {
      const days = Math.floor(minutes / (24 * 60));
      const hours = Math.floor((minutes % (24 * 60)) / 60);
      return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
    }
  };

  return (
    <Card style={styles.container}>
      <TouchableOpacity
        style={styles.content}
        onPress={() => router.push('/(tabs)/reminders')}
        testID="upcoming-reminders-card"
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Bell size={20} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>
              Upcoming Reminder
            </Text>
          </View>
          <ChevronRight size={16} color={colors.textSecondary} />
        </View>

        {nextReminder && (
          <View style={styles.reminderInfo}>
            <Text style={[styles.reminderTitle, { color: colors.text }]}>
              {nextReminder.reminder.title}
            </Text>
            <View style={styles.reminderDetails}>
              <Clock size={14} color={colors.textSecondary} />
              <Text style={[styles.reminderTime, { color: colors.textSecondary }]}>
                {NotificationService.formatTime(nextReminder.reminder.time)}
              </Text>
              <Text style={[styles.timeUntil, { color: colors.primary }]}>
                in {formatTimeUntil(nextReminder.timeDiff)}
              </Text>
            </View>
          </View>
        )}

        {activeReminders.length > 1 && (
          <Text style={[styles.moreReminders, { color: colors.textSecondary }]}>
            +{activeReminders.length - 1} more reminder{activeReminders.length > 2 ? 's' : ''}
          </Text>
        )}
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  reminderInfo: {
    marginBottom: 8,
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  reminderDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderTime: {
    fontSize: 12,
    marginLeft: 4,
    marginRight: 12,
  },
  timeUntil: {
    fontSize: 12,
    fontWeight: '600',
  },
  moreReminders: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});