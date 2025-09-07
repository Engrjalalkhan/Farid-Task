import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { History, Lock } from 'lucide-react-native';

import { colors } from '@/constants/colors';
import { Card } from './Card';
import { PremiumGate } from './PremiumGate';
import { useRecentFastingHistory } from '@/hooks/fasting-store';
import { usePremium } from '@/hooks/use-premium';
import { formatDate, formatHoursMinutes } from '@/utils/time';
import { fastingProtocols } from '@/constants/fasting';
import { PREMIUM_FEATURES } from '@/constants/subscription';

export const FastingHistory: React.FC = () => {
  const recentHistory = useRecentFastingHistory(5);
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate, canUseFeature } = usePremium();
  
  const renderHistoryItem = ({ item }: { item: any }) => {
    const protocol = fastingProtocols.find(p => p.id === item.protocolId);
    const duration = item.endTime ? item.endTime - item.startTime : 0;
    
    return (
      <View style={styles.historyItem} testID={`history-item-${item.id}`}>
        <View style={styles.historyItemLeft}>
          <Text style={styles.historyDate}>{formatDate(item.startTime)}</Text>
          <Text style={styles.historyProtocol}>{protocol?.name || ''}</Text>
        </View>
        
        <View style={styles.historyItemRight}>
          <Text style={styles.historyDuration}>{formatHoursMinutes(duration)}</Text>
          <View style={[
            styles.completionBadge, 
            item.completed ? styles.completedBadge : styles.incompleteBadge
          ]}>
            <Text style={[
              styles.completionText,
              item.completed ? styles.completedText : styles.incompleteText
            ]}>
              {item.completed ? 'Completed' : 'Incomplete'}
            </Text>
          </View>
        </View>
      </View>
    );
  };
  
  const canViewHistory = canUseFeature(PREMIUM_FEATURES.FASTING_HISTORY);
  
  if (!canViewHistory) {
    return (
      <>
        <TouchableOpacity 
          style={styles.lockedContainer}
          onPress={() => requirePremium('Fasting History', PREMIUM_FEATURES.FASTING_HISTORY, 'View your complete fasting history and track your progress over time')}
        >
          <View style={styles.lockedHeader}>
            <Lock size={20} color={colors.textSecondary} />
            <Text style={styles.lockedTitle}>Fasting History</Text>
          </View>
          <Text style={styles.lockedDescription}>
            Unlock to view your complete fasting history and track your progress
          </Text>
        </TouchableOpacity>
        
        <PremiumGate
          visible={gateVisible}
          onClose={closeGate}
          feature={gateFeature}
          featureKey={gateFeatureKey}
          description={gateDescription}
        />
      </>
    );
  }
  
  return (
    <>
      <Card style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <History size={20} color={colors.primary} />
            <Text style={styles.title}>Recent Fasts</Text>
          </View>
        </View>
        
        {recentHistory.length > 0 ? (
          <FlatList
            data={recentHistory}
            renderItem={renderHistoryItem}
            keyExtractor={(item, index) => {
              // Create a unique key using multiple properties to ensure uniqueness
              const baseKey = item.id || `${item.startTime}-${item.protocolId}`;
              return `history-${baseKey}-${index}-${item.startTime}`;
            }}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No fasting history yet</Text>
            <Text style={styles.emptySubtext}>Complete your first fast to see it here</Text>
          </View>
        )}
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
    marginBottom: 16,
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
  listContent: {
    gap: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyItemLeft: {
    gap: 4,
  },
  historyItemRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  historyDate: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  historyProtocol: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  historyDuration: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  completionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  completedBadge: {
    backgroundColor: `${colors.success}20`,
  },
  incompleteBadge: {
    backgroundColor: `${colors.warning}20`,
  },
  completionText: {
    fontSize: 12,
    fontWeight: '500',
  },
  completedText: {
    color: colors.success,
  },
  incompleteText: {
    color: colors.warning,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  
  // Locked section styles
  lockedContainer: {
    marginHorizontal: 16,
    padding: 16,
    backgroundColor: colors.card,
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  lockedDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});