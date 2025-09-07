import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, Target, Zap } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { CircularProgress } from './CircularProgress';
import { formatTime, formatTimeOfDay } from '@/utils/time';
import { FastingSession } from '@/types/fasting';
import { fastingProtocols } from '@/constants/fasting';

interface FastingProgressRingProps {
  session: FastingSession | null;
  timeRemaining: number;
  progress: number;
}

export const FastingProgressRing: React.FC<FastingProgressRingProps> = ({
  session,
  timeRemaining,
  progress
}) => {
  if (!session) {
    return (
      <View style={styles.container}>
        <CircularProgress
          progress={0}
          size={220}
          strokeWidth={16}
          progressColor={colors.primary}
          backgroundColor={`${colors.primary}15`}
          style={styles.progressRing}
        >
          <View style={styles.centerContent}>
            <Clock size={32} color={colors.textSecondary} />
            <Text style={styles.statusText}>Ready to Fast</Text>
            <Text style={styles.instructionText}>Select a protocol to begin</Text>
          </View>
        </CircularProgress>
      </View>
    );
  }
  
  const protocol = fastingProtocols.find(p => p.id === session.protocolId);
  const isFasting = session.state === 'fasting';
  const isEating = session.state === 'eating';
  
  const ringColor = isFasting ? colors.primary : colors.warning;
  const backgroundColor = isFasting ? `${colors.primary}15` : `${colors.warning}15`;
  
  const getPhaseIcon = () => {
    if (isFasting) return <Zap size={28} color={ringColor} />;
    if (isEating) return <Target size={28} color={ringColor} />;
    return <Clock size={28} color={colors.textSecondary} />;
  };
  
  const getPhaseText = () => {
    if (isFasting) return 'Fasting';
    if (isEating) return 'Eating Window';
    return 'Idle';
  };
  
  const getSubText = () => {
    const endTime = formatTimeOfDay(session.targetEndTime);
    if (isFasting) return `Fast ends at ${endTime}`;
    if (isEating) return `Window closes at ${endTime}`;
    return '';
  };
  
  const getProgressText = () => {
    if (timeRemaining <= 0) {
      return isFasting ? 'Fast Complete!' : 'Window Closed!';
    }
    return formatTime(timeRemaining);
  };
  
  const getProgressPercentage = () => {
    return `${Math.round(progress * 100)}%`;
  };
  
  return (
    <View style={styles.container}>
      <CircularProgress
        progress={progress}
        size={220}
        strokeWidth={16}
        progressColor={ringColor}
        backgroundColor={backgroundColor}
        style={styles.progressRing}
      >
        <View style={styles.centerContent}>
          {getPhaseIcon()}
          <Text style={[styles.statusText, { color: ringColor }]}>
            {getPhaseText()}
          </Text>
          <Text style={styles.timeText}>
            {getProgressText()}
          </Text>
          <Text style={styles.percentageText}>
            {getProgressPercentage()}
          </Text>
          {protocol && (
            <Text style={styles.protocolText}>
              {protocol.name}
            </Text>
          )}
        </View>
      </CircularProgress>
      
      <Text style={styles.subText}>{getSubText()}</Text>
      
      {/* Progress indicators */}
      <View style={styles.indicators}>
        <View style={styles.indicator}>
          <View style={[
            styles.indicatorDot,
            { backgroundColor: isFasting ? ringColor : colors.border }
          ]} />
          <Text style={styles.indicatorText}>Fast</Text>
        </View>
        
        <View style={styles.indicatorLine} />
        
        <View style={styles.indicator}>
          <View style={[
            styles.indicatorDot,
            { backgroundColor: isEating ? ringColor : colors.border }
          ]} />
          <Text style={styles.indicatorText}>Eat</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },
  progressRing: {
    marginVertical: 8,
  },
  centerContent: {
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  timeText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginVertical: 2,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  protocolText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 2,
  },
  instructionText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  subText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  indicator: {
    alignItems: 'center',
    gap: 6,
  },
  indicatorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  indicatorText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  indicatorLine: {
    width: 40,
    height: 2,
    backgroundColor: colors.border,
    borderRadius: 1,
  },
});