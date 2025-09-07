import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart3 } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from './Card';
import { useFasting } from '@/hooks/fasting-store';
import { getDateString } from '@/utils/time';

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 80; // Account for margins and padding

interface DayData {
  date: string;
  dayName: string;
  completed: boolean;
  fastCount: number;
  isToday: boolean;
}

export const WeeklyProgressChart: React.FC = () => {
  const { fastingHistory } = useFasting();
  
  const weekData = useMemo((): DayData[] => {
    const today = new Date();
    const todayString = getDateString(today.getTime());
    const weekData: DayData[] = [];
    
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
      
      weekData.push({
        date: dateString,
        dayName: date.toLocaleDateString('en', { weekday: 'short' }),
        completed,
        fastCount: dayFasts.length,
        isToday: dateString === todayString
      });
    }
    
    return weekData;
  }, [fastingHistory]);
  
  const completedDays = weekData.filter(day => day.completed).length;
  const completionRate = (completedDays / 7) * 100;
  
  const renderChart = () => {
    const barWidth = (chartWidth - 48) / 7; // 48px for spacing
    const maxHeight = 60;
    
    return (
      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {weekData.map((day, index) => {
            const height = day.completed ? maxHeight : 16;
            
            return (
              <View key={day.date} style={styles.barContainer}>
                <View 
                  style={[
                    styles.bar,
                    {
                      width: barWidth - 6,
                      height,
                      backgroundColor: day.completed 
                        ? day.isToday 
                          ? colors.primary
                          : colors.success
                        : day.isToday 
                          ? colors.primary + '40'
                          : colors.border
                    }
                  ]}
                />
                <Text style={[
                  styles.dayLabel,
                  day.isToday && styles.todayLabel
                ]}>
                  {day.dayName}
                </Text>
                {day.isToday && (
                  <View style={styles.todayIndicator} />
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };
  
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <BarChart3 size={18} color={colors.primary} />
          <Text style={styles.title}>Weekly Progress</Text>
        </View>
        
        <View style={styles.statsContainer}>
          <Text style={styles.completionRate}>{completionRate.toFixed(0)}%</Text>
          <Text style={styles.completionLabel}>Success Rate</Text>
        </View>
      </View>
      
      {renderChart()}
      
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{completedDays}</Text>
          <Text style={styles.summaryLabel}>Days Completed</Text>
        </View>
        
        <View style={styles.summaryDivider} />
        
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{7 - completedDays}</Text>
          <Text style={styles.summaryLabel}>Days Remaining</Text>
        </View>
      </View>
      
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
          <Text style={styles.legendText}>Completed</Text>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Today</Text>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.border }]} />
          <Text style={styles.legendText}>Not completed</Text>
        </View>
      </View>
    </Card>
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
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  completionRate: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  completionLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  
  // Chart styles
  chartContainer: {
    marginBottom: 20,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 80,
    paddingHorizontal: 4,
  },
  barContainer: {
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  bar: {
    borderRadius: 4,
    minHeight: 16,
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
  todayIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    position: 'absolute',
    bottom: -12,
  },
  
  // Summary styles
  summary: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
  },
  summaryItem: {
    alignItems: 'center',
    gap: 4,
  },
  summaryNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },
  
  // Legend styles
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    flexWrap: 'wrap',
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
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});