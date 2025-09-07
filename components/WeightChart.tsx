import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { TrendingUp, TrendingDown } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { WeightEntry } from '@/types/fasting';

interface WeightChartProps {
  weightHistory: WeightEntry[];
  weightUnit: string;
}

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 80;
const chartHeight = 200;

export function WeightChart({ weightHistory, weightUnit }: WeightChartProps) {
  if (weightHistory.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No weight data available</Text>
        <Text style={styles.emptySubtext}>Start tracking your weight to see progress</Text>
      </View>
    );
  }

  const sortedHistory = [...weightHistory].sort((a, b) => a.timestamp - b.timestamp);
  const weights = sortedHistory.map(entry => entry.weight);
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const weightRange = maxWeight - minWeight || 1;

  const getYPosition = (weight: number) => {
    return chartHeight - ((weight - minWeight) / weightRange) * chartHeight;
  };

  const getXPosition = (index: number) => {
    return (index / Math.max(sortedHistory.length - 1, 1)) * chartWidth;
  };

  // const pathData = sortedHistory
  //   .map((entry, index) => {
  //     const x = getXPosition(index);
  //     const y = getYPosition(entry.weight);
  //     return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  //   })
  //   .join(' ');

  const trend = sortedHistory.length >= 2 
    ? sortedHistory[sortedHistory.length - 1].weight - sortedHistory[0].weight
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weight Progress</Text>
        {trend !== 0 && (
          <View style={styles.trendContainer}>
            {trend < 0 ? (
              <TrendingDown size={16} color={colors.success} />
            ) : (
              <TrendingUp size={16} color={colors.warning} />
            )}
            <Text style={[
              styles.trendText,
              { color: trend < 0 ? colors.success : colors.warning }
            ]}>
              {trend > 0 ? '+' : ''}{trend.toFixed(1)} {weightUnit}
            </Text>
          </View>
        )}
      </View>
      
      <View style={styles.chartContainer}>
        <View style={styles.yAxis}>
          <Text style={styles.axisLabel}>{maxWeight.toFixed(1)}</Text>
          <Text style={styles.axisLabel}>{((maxWeight + minWeight) / 2).toFixed(1)}</Text>
          <Text style={styles.axisLabel}>{minWeight.toFixed(1)}</Text>
        </View>
        
        <View style={styles.chart}>
          <View style={styles.gridLines}>
            {[0, 1, 2, 3, 4].map(i => (
              <View
                key={i}
                style={[
                  styles.gridLine,
                  { top: (i / 4) * chartHeight }
                ]}
              />
            ))}
          </View>
          
          <View style={styles.dataPoints}>
            {sortedHistory.map((entry, index) => (
              <View
                key={entry.id}
                style={[
                  styles.dataPoint,
                  {
                    left: getXPosition(index) - 4,
                    top: getYPosition(entry.weight) - 4,
                  }
                ]}
              />
            ))}
          </View>
          
          {sortedHistory.length > 1 && (
            <View style={styles.lineContainer}>
              <View style={styles.line} />
            </View>
          )}
        </View>
      </View>
      
      <View style={styles.xAxis}>
        <Text style={styles.axisLabel}>
          {new Date(sortedHistory[0]?.timestamp).toLocaleDateString()}
        </Text>
        <Text style={styles.axisLabel}>Recent</Text>
      </View>
      
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Current</Text>
          <Text style={styles.statValue}>
            {sortedHistory[sortedHistory.length - 1]?.weight.toFixed(1)} {weightUnit}
          </Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Goal Range</Text>
          <Text style={styles.statValue}>
            {(minWeight - 2).toFixed(1)} - {(minWeight + 2).toFixed(1)} {weightUnit}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    margin: 16,
  },
  emptyContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 32,
    margin: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  chartContainer: {
    flexDirection: 'row',
    height: chartHeight,
    marginBottom: 16,
  },
  yAxis: {
    width: 40,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  chart: {
    flex: 1,
    position: 'relative',
  },
  gridLines: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  gridLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.3,
  },
  dataPoints: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  dataPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  lineContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  line: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: colors.primary,
    opacity: 0.6,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingLeft: 40,
  },
  axisLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
});