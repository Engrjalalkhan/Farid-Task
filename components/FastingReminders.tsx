import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Bell, Plus, Clock, Calendar } from 'lucide-react-native';

import { useFasting } from '@/hooks/fasting-store';
import { useTheme } from '@/hooks/theme-context';
import { usePremium } from '@/hooks/use-premium';
import { FastingReminder } from '@/types/fasting';
import { recommendedFastingTimes } from '@/constants/fasting';
import { NotificationService } from '@/utils/notifications';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { PremiumGate } from '@/components/PremiumGate';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';
import { router } from 'expo-router';

export function FastingReminders() {
  const { reminders, updateReminder } = useFasting();
  const { colors } = useTheme();
  const { requirePremium, gateVisible, gateFeature, gateFeatureKey, gateDescription, closeGate, canUseFeature } = usePremium();
  const [showAddForm, setShowAddForm] = useState<boolean>(false);


  const handleToggleReminder = async (reminder: FastingReminder) => {
    console.log('It is the plus button tapping');
    console.log('Toggling reminder:', reminder.id, 'current state:', reminder.enabled);
    
    

    try {
      if (reminder.enabled) {
        // Disable reminder - cancel notification
        console.log('Disabling reminder and canceling notification');
        if (reminder.notificationId) {
          await NotificationService.cancelReminder(reminder.notificationId);
        }
        updateReminder(reminder.id, { enabled: false, notificationId: undefined });
        console.log('Reminder disabled successfully');
      } else {
        // Enable reminder - schedule notification
        console.log('Enabling reminder and scheduling notification');
        
        // First check if we have notification permissions
        const hasPermission = await NotificationService.requestPermissions();
        if (!hasPermission && Platform.OS !== 'web') {
          Alert.alert(
            'Notification Permission Required',
            'Please enable notifications in your device settings to receive fasting reminders.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Continue Anyway', 
                onPress: () => {
                  // Enable reminder without notifications
                  updateReminder(reminder.id, { enabled: true, notificationId: `no-permission-${reminder.id}` });
                }
              }
            ]
          );
          return;
        }
        
        const notificationId = await NotificationService.scheduleReminder(reminder);
        
        if (notificationId) {
          updateReminder(reminder.id, { enabled: true, notificationId });
          console.log('Reminder enabled successfully with notification ID:', notificationId);
        } else {
          // Still enable the reminder even if notification scheduling fails
          updateReminder(reminder.id, { enabled: true, notificationId: `fallback-${reminder.id}` });
          console.log('Reminder enabled with fallback ID');
        }
      }
    } catch (error) {
      console.error('Error toggling reminder:', error);
      // Still try to update the reminder state
      updateReminder(reminder.id, { enabled: !reminder.enabled });
    }
  };



  const formatDays = (days: number[]): string => {
    if (days.length === 7) return 'Every day';
    if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Weekdays';
    if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends';
    
    return days
      .sort()
      .map(day => NotificationService.getDayAbbreviation(day))
      .join(', ');
  };

  const FIRST_REMINDING_KEY = 'first_reminding_done';

  const handleStartReminding = async () => {
    try {
      // Check if this is the first fasting session
      const firstFastingDone = await AsyncStorage.getItem(FIRST_REMINDING_KEY);
  
      if (!firstFastingDone) {
        // ✅ First fasting session is free
        console.log('✅ First fasting is free');

        //show the form
        setShowAddForm(true);
        await AsyncStorage.setItem(FIRST_REMINDING_KEY, 'true');
        return;
      }
  
      // Check RevenueCat subscription
      const customerInfo = await Purchases.getCustomerInfo();
  
      if (typeof customerInfo.entitlements.active['Pro'] !== 'undefined') {
        // ✅ Premium user → allow fasting
        console.log('👑 Premium user → start fasting');
        //show the form
        setShowAddForm(true);
      } else {
        // 🚧 Non-premium → show subscription page
        console.log('💰 Non-premium → redirect to subscription');
        router.push('/subscription');
      }
    } catch (e) {
      console.error('⚠️ Error checking subscription:', e);
      //Alert.alert('Error', 'Could not verify subscription status. Please try again.');
    }
  };


  return (
    <View style={styles.container}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <Bell size={24} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Fasting Reminders</Text>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => {
            handleStartReminding()
          }}
          testID="add-reminder-button"
        >
          <Plus size={20} color={colors.surface} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {reminders.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyState}>
              <Bell size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No Reminders Set</Text>
              <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                Add your first fasting reminder to stay consistent with your schedule
              </Text>
              <Button
                title="Add Reminder"
                onPress={() => {handleStartReminding()}}
                style={styles.emptyButton}
              />
            </View>
          </Card>
        ) : (
          reminders.slice(0, canUseFeature('SMART_REMINDERS') ? reminders.length : 2).map((reminder, index) => (
            <Card key={reminder.id} style={styles.reminderCard}>
              <View style={styles.reminderHeader}>
                <View style={styles.reminderInfo}>
                  <Text style={[styles.reminderTitle, { color: colors.text }]}>
                    {reminder.title}
                  </Text>
                  <View style={styles.reminderDetails}>
                    <Clock size={14} color={colors.textSecondary} />
                    <Text style={[styles.reminderTime, { color: colors.textSecondary }]}>
                      {NotificationService.formatTime(reminder.time)}
                    </Text>
                    <Calendar size={14} color={colors.textSecondary} style={styles.calendarIcon} />
                    <Text style={[styles.reminderDays, { color: colors.textSecondary }]}>
                      {formatDays(reminder.days)}
                    </Text>
                  </View>
                </View>
                <View style={styles.switchContainer}>
                  <TouchableOpacity
                    onPress={() => handleToggleReminder(reminder)}
                    style={[
                      styles.customSwitch,
                      {
                        backgroundColor: reminder.enabled ? colors.primary : colors.border,
                      }
                    ]}
                    testID={`reminder-switch-${reminder.id}`}
                  >
                    <View
                      style={[
                        styles.switchThumb,
                        {
                          backgroundColor: colors.surface,
                          transform: [{ translateX: reminder.enabled ? 20 : 2 }],
                        }
                      ]}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              

            </Card>
          ))
        )}
        
        {!canUseFeature('SMART_REMINDERS') && reminders.length > 2 && (
          <TouchableOpacity 
            style={[styles.lockedCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => requirePremium('Smart Reminders', 'SMART_REMINDERS', 'Unlock unlimited reminders and advanced scheduling options')}
          >
            <View style={styles.lockedContent}>
              <Bell size={24} color={colors.textSecondary} />
              <Text style={[styles.lockedTitle, { color: colors.text }]}>+{reminders.length - 2} More Reminders</Text>
              <Text style={[styles.lockedDescription, { color: colors.textSecondary }]}>
                Upgrade to premium to access all your reminders
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>

      {showAddForm && (
        <AddReminderModal
          visible={showAddForm}
          onClose={() => setShowAddForm(false)}
        />
      )}
      

      
      <PremiumGate
        visible={gateVisible}
        onClose={closeGate}
        feature={gateFeature}
        featureKey={gateFeatureKey}
        description={gateDescription}
      />
    </View>
  );
}

interface AddReminderModalProps {
  visible: boolean;
  onClose: () => void;
}



function AddReminderModal({ visible, onClose }: AddReminderModalProps) {
  const { addReminder } = useFasting();
  const { colors } = useTheme();

  const handleSelectRecommended = async (recommendedTime: typeof recommendedFastingTimes[0]) => {
    try {
      console.log('Adding recommended reminder:', recommendedTime.name);
      
      const reminder = addReminder({
        title: recommendedTime.name,
        time: recommendedTime.time,
        enabled: false, // Start disabled, user can enable manually
        days: [1, 2, 3, 4, 5, 6, 0], // All days
        type: 'start_fast',
        protocolId: recommendedTime.protocolId,
      });

      console.log('Reminder added successfully:', reminder.id);
      
      Alert.alert(
        'Reminder Added',
        `"${recommendedTime.name}" has been added to your reminders. You can enable it from the reminders list.`,
        [{ text: 'OK' }]
      );

      onClose();
    } catch (error) {
      console.error('Error adding reminder:', error);
      Alert.alert(
        'Error', 
        'Failed to add reminder. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  if (!visible) return null;

  return (
    <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
      <View style={[styles.modal, { backgroundColor: colors.surface }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Add Fasting Reminder</Text>
          <TouchableOpacity onPress={onClose} testID="close-modal">
            <Text style={[styles.closeButton, { color: colors.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recommended Times</Text>
          
          {recommendedFastingTimes.map((time) => (
            <TouchableOpacity
              key={time.id}
              style={[
                styles.recommendedItem,
                { 
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                }
              ]}
              onPress={() => handleSelectRecommended(time)}
              testID={`recommended-time-${time.id}`}
            >
              <View style={styles.recommendedInfo}>
                <Text style={[styles.recommendedName, { color: colors.text }]}>
                  {time.name}
                </Text>
                <Text style={[styles.recommendedDescription, { color: colors.textSecondary }]}>
                  {time.description}
                </Text>
                <View style={styles.recommendedMeta}>
                  <Text style={[styles.recommendedTime, { color: colors.primary }]}>
                    {NotificationService.formatTime(time.time)}
                  </Text>
                  <Text style={[styles.recommendedCategory, { color: colors.textSecondary }]}>
                    {time.category}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 12,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyCard: {
    padding: 32,
  },
  emptyState: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
  },
  reminderCard: {
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  reminderInfo: {
    flex: 1,
    marginRight: 16,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  reminderDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  reminderTime: {
    fontSize: 14,
    marginLeft: 6,
    marginRight: 16,
  },
  calendarIcon: {
    marginLeft: 0,
  },
  reminderDays: {
    fontSize: 14,
    marginLeft: 6,
  },
  switchContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 8,
  },
  customSwitch: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },

  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    fontSize: 24,
    fontWeight: '300',
  },
  modalContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  recommendedItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
  },
  recommendedInfo: {
    flex: 1,
  },
  recommendedName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  recommendedDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  recommendedMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recommendedTime: {
    fontSize: 14,
    fontWeight: '600',
  },
  recommendedCategory: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  lockedCard: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  lockedContent: {
    alignItems: 'center',
  },
  lockedTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  lockedDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeInput: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  daysSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  dayOptionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});