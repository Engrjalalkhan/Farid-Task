import React from 'react';
import { View, StyleSheet, Text, ViewStyle, TextStyle, Platform } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/constants/colors';

type CircularProgressProps = {
  progress: number; // 0 to 1
  size: number;
  strokeWidth: number;
  progressColor?: string;
  backgroundColor?: string;
  children?: React.ReactNode;
  style?: ViewStyle;
};

export const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  size,
  strokeWidth,
  progressColor = colors.primary,
  backgroundColor = colors.border,
  children,
  style,
}) => {
  // Ensure progress is between 0 and 1
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  
  // Calculate radius and center point
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate stroke dash offset based on progress
  const strokeDashoffset = circumference * (1 - clampedProgress);

  // On web, we need to handle animated SVG differently
  const renderProgress = () => {
    if (Platform.OS === 'web') {
      return (
        <Svg width={size} height={size}>
          {/* Background Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={backgroundColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          
          {/* Progress Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90, ${center}, ${center})`}
          />
        </Svg>
      );
    } else {
      // For native platforms
      return (
        <Svg width={size} height={size}>
          {/* Background Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={backgroundColor}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          
          {/* Progress Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90, ${center}, ${center})`}
          />
        </Svg>
      );
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }, style]} testID="circular-progress">
      {renderProgress()}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );
};

type ProgressTextProps = {
  title: string;
  value: string;
  titleStyle?: TextStyle;
  valueStyle?: TextStyle;
};

export const ProgressText: React.FC<ProgressTextProps> = ({ 
  title, 
  value, 
  titleStyle, 
  valueStyle 
}) => {
  return (
    <View style={styles.textContainer}>
      <Text style={[styles.value, valueStyle]}>{value}</Text>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
});