import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { TrendingUp, Calendar, Award, Lock } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from './Card';
import { useFasting } from '@/hooks/fasting-store';
import { usePremium } from '@/hooks/use-premium';
import { PremiumGate } from './PremiumGate';
import { formatHoursMinutes, getDateString } from '@/utils/time';
import { PREMIUM_FEATURES } from '@/constants/subscription';

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 64; // Account for margins and padding

interface WeeklyData {
  date: string;
  completed: boolean;
  duration: number;
  dayOfWeek: string;
}

interface StreakData {
  current: number;
  longest: number;
  thisWeek: number;
}

interface StatsData {
  totalFasts: number;
  completedFasts: number;
  averageDuration: number;
  completionRate: number;
}

export const FastingAnalytics: React.FC = () => {
  const { fastingHistory } = useFasting();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate, canUseFeature } = usePremium();
  
  const weeklyData = useMemo((): WeeklyData[] => {
    const today = new Date();
    const weekData: WeeklyData[] = [];
    
    // Get last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = getDateString(date.getTime());
      
      const dayFasts = fastingHistory.filter(fast => {
        const fastDate = getDateString(fast.startTime);
        return fastDate === dateString;
      });
      
      const completed = dayFasts.some(fast => fast.completed);
      const totalDuration = dayFasts.reduce((sum, fast) => {
        return sum + (fast.endTime ? fast.endTime - fast.startTime : 0);
      }, 0);
      
      weekData.push({
        date: dateString,
        completed,
        duration: totalDuration,
        dayOfWeek: date.toLocaleDateString('en', { weekday: 'short' })
      });
    }
    
    return weekData;
  }, [fastingHistory]);
  
  const streakData = useMemo((): StreakData => {
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let thisWeekCompleted = 0;
    
    // Sort history by date (newest first)
    const sortedHistory = [...fastingHistory].sort((a, b) => b.startTime - a.startTime);
    
    // Calculate current streak (from today backwards)
    const today = getDateString(Date.now());
    let checkDate = new Date();
    
    while (true) {
      const dateString = getDateString(checkDate.getTime());
      const dayFasts = sortedHistory.filter(fast => {
        return getDateString(fast.startTime) === dateString;
      });
      
      if (dayFasts.some(fast => fast.completed)) {
        currentStreak++;
        if (dateString >= weeklyData[0]?.date) {
          thisWeekCompleted++;
        }
      } else if (dateString !== today) {
        // Only break streak if it's not today (user might still fast today)
        break;
      }
      
      checkDate.setDate(checkDate.getDate() - 1);
      
      // Prevent infinite loop
      if (currentStreak > 365) break;
    }
    
    // Calculate longest streak
    for (const fast of sortedHistory) {
      if (fast.completed) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }
    
    return {
      current: currentStreak,
      longest: longestStreak,
      thisWeek: thisWeekCompleted
    };
  }, [fastingHistory, weeklyData]);
  
  const statsData = useMemo((): StatsData => {
    const totalFasts = fastingHistory.length;
    const completedFasts = fastingHistory.filter(fast => fast.completed).length;
    const totalDuration = fastingHistory
      .filter(fast => fast.completed && fast.endTime)
      .reduce((sum, fast) => sum + (fast.endTime! - fast.startTime), 0);
    
    const averageDuration = completedFasts > 0 ? totalDuration / completedFasts : 0;
    const completionRate = totalFasts > 0 ? (completedFasts / totalFasts) * 100 : 0;
    
    return {
      totalFasts,
      completedFasts,
      averageDuration,
      completionRate
    };
  }, [fastingHistory]);
  
  const renderWeeklyChart = () => {
    const barWidth = (chartWidth - 48) / 7; // 48px for padding between bars
    const maxHeight = 80;
    
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>This Week&apos;s Progress</Text>
        <View style={styles.chart}>
          {weeklyData.map((day, index) => {
            const height = day.completed ? maxHeight : 20;
            const isToday = day.date === getDateString(Date.now());
            
            return (
              <View key={day.date} style={styles.barContainer}>
                <View 
                  style={[
                    styles.bar,
                    {
                      width: barWidth - 8,
                      height,
                      backgroundColor: day.completed 
                        ? colors.success 
                        : isToday 
                          ? colors.primary + '40'
                          : colors.border
                    }
                  ]}
                />
                <Text style={[
                  styles.dayLabel,
                  isToday && styles.todayLabel
                ]}>
                  {day.dayOfWeek}
                </Text>
              </View>
            );
          })}
        </View>
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={styles.legendText}>Completed</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
            <Text style={styles.legendText}>Not completed</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderStreakSection = () => {
    return (
      <View style={styles.streakContainer}>
        <View style={styles.streakHeader}>
          <Award size={20} color={colors.warning} />
          <Text style={styles.sectionTitle}>Streak</Text>
        </View>
        
        <View style={styles.streakStats}>
          <View style={styles.streakItem}>
            <Text style={styles.streakNumber}>{streakData.current}</Text>
            <Text style={styles.streakLabel}>Current</Text>
          </View>
          
          <View style={styles.streakDivider} />
          
          <View style={styles.streakItem}>
            <Text style={styles.streakNumber}>{streakData.longest}</Text>
            <Text style={styles.streakLabel}>Best</Text>
          </View>
          
          <View style={styles.streakDivider} />
          
          <View style={styles.streakItem}>
            <Text style={styles.streakNumber}>{streakData.thisWeek}</Text>
            <Text style={styles.streakLabel}>This Week</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderStatsSection = () => {
    const canViewStats = canUseFeature(PREMIUM_FEATURES.ADVANCED_ANALYTICS);
    
    if (!canViewStats) {
      return (
        <TouchableOpacity 
          style={styles.lockedSection}
          onPress={() => requirePremium('Advanced Analytics', PREMIUM_FEATURES.ADVANCED_ANALYTICS, 'Get detailed insights about your fasting patterns and performance')}
        >
          <View style={styles.lockedHeader}>
            <Lock size={20} color={colors.textSecondary} />
            <Text style={styles.lockedTitle}>Advanced Statistics</Text>
          </View>
          <Text style={styles.lockedDescription}>
            Unlock detailed analytics including success rates, average duration, and more insights
          </Text>
        </TouchableOpacity>
      );
    }
    
    return (
      <View style={styles.statsContainer}>
        <View style={styles.statsHeader}>
          <TrendingUp size={20} color={colors.info} />
          <Text style={styles.sectionTitle}>Statistics</Text>
        </View>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsData.totalFasts}</Text>
            <Text style={styles.statLabel}>Total Fasts</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsData.completionRate.toFixed(0)}%</Text>
            <Text style={styles.statLabel}>Success Rate</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statsData.completedFasts}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {formatHoursMinutes(statsData.averageDuration)}
            </Text>
            <Text style={styles.statLabel}>Avg Duration</Text>
          </View>
        </View>
      </View>
    );
  };
  
  if (fastingHistory.length === 0) {
    return (
      <Card style={styles.container}>
        <View style={styles.emptyContainer}>
          <Calendar size={48} color={colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Data Yet</Text>
          <Text style={styles.emptyText}>
            Complete a few fasts to see your progress analytics
          </Text>
        </View>
      </Card>
    );
  }
  
  return (
    <>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <TrendingUp size={20} color={colors.primary} />
            <Text style={styles.title}>Progress Analytics</Text>
          </View>
        </View>
        
        {renderWeeklyChart()}
        {renderStreakSection()}
        {renderStatsSection()}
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
    marginBottom: 20,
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
  
  // Chart styles
  chartContainer: {
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginBottom: 12,
  },
  barContainer: {
    alignItems: 'center',
    gap: 8,
  },
  bar: {
    borderRadius: 4,
    minHeight: 20,
  },
  dayLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  todayLabel: {
    color: colors.primary,
    fontWeight: '600',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  
  // Streak styles
  streakContainer: {
    marginBottom: 24,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  streakStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  streakItem: {
    alignItems: 'center',
    gap: 4,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.warning,
  },
  streakLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  streakDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  
  // Stats styles
  statsContainer: {
    marginBottom: 8,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: colors.background,
    borderRadius: 8,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.info,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  
  // Empty state
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  // Locked section styles
  lockedSection: {
    marginBottom: 8,
    padding: 16,
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  lockedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  lockedTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  lockedDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
  },
});