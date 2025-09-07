import React from 'react';
import { View, ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/theme-context';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevation?: number;
  testID?: string;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  style, 
  elevation = 1,
  testID = "card"
}) => {
  const { colors } = useTheme();
  
  return (
    <View 
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: 12,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 6,
          marginVertical: 8,
          shadowOpacity: 0.1 * elevation,
          elevation: elevation * 2,
        },
        style
      ]}
      testID={testID}
    >
      {children}
    </View>
  );
};

