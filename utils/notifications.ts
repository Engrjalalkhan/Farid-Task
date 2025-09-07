import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { FastingReminder } from '@/types/fasting';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') {
      console.log('Notifications not supported on web platform');
      return false;
    }

    try {
      console.log('Checking current notification permissions...');
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      console.log('Current notification permission status:', existingStatus);

      if (existingStatus !== 'granted') {
        console.log('Requesting notification permissions from user...');
        const { status } = await Notifications.requestPermissionsAsync({
          ios: {
            allowAlert: true,
            allowBadge: true,
            allowSound: true,
          },
        });
        finalStatus = status;
        console.log('Permission request result:', finalStatus);
      }

      const isGranted = finalStatus === 'granted';
      console.log('Final permission status - granted:', isGranted);
      
      if (!isGranted) {
        console.log('Notification permissions denied by user. Status:', finalStatus);
      }

      return isGranted;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  static async scheduleReminder(reminder: FastingReminder): Promise<string | null> {
    if (Platform.OS === 'web') {
      console.log('Notifications not supported on web - using mock ID');
      // Return a mock ID for web to allow the UI to work
      return `web-mock-${reminder.id}-${Date.now()}`;
    }

    try {
      console.log('Scheduling reminder:', reminder.title, 'at', reminder.time);
      
      // Validate time format first
      const timeMatch = reminder.time.match(/^(\d{1,2}):(\d{2})$/);
      if (!timeMatch) {
        console.error('Invalid time format:', reminder.time);
        return `fallback-${reminder.id}-${Date.now()}`;
      }

      const hours = parseInt(timeMatch[1], 10);
      const minutes = parseInt(timeMatch[2], 10);
      
      if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        console.error('Invalid time values:', { hours, minutes });
        return `fallback-${reminder.id}-${Date.now()}`;
      }
      
      console.log('Parsed time:', { hours, minutes });
      
      // Validate days array
      if (!reminder.days || reminder.days.length === 0) {
        console.error('No days selected for reminder');
        return `fallback-${reminder.id}-${Date.now()}`;
      }
      
      // Check permissions
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.log('No notification permissions - returning fallback ID');
        return `no-permission-${reminder.id}-${Date.now()}`;
      }
      
      // Create notification content
      const content: Notifications.NotificationContentInput = {
        title: reminder.title,
        body: this.getNotificationBody(reminder),
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        categoryIdentifier: 'fasting-reminder',
        data: {
          reminderId: reminder.id,
          type: reminder.type,
        },
      };

      console.log('Notification content:', content);

      // Schedule for each selected day
      const notificationIds: string[] = [];
      
      for (const dayOfWeek of reminder.days) {
        // Validate day value
        if (dayOfWeek < 0 || dayOfWeek > 6) {
          console.error('Invalid day of week:', dayOfWeek);
          continue;
        }
        
        // Convert day format: Sunday=0 becomes Sunday=1, Monday=1 becomes Monday=2, etc.
        const weekday = dayOfWeek === 0 ? 1 : dayOfWeek + 1;
        
        const trigger: Notifications.WeeklyTriggerInput = {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday,
          hour: hours,
          minute: minutes,
        };

        console.log('Scheduling for day:', dayOfWeek, 'converted to weekday:', weekday, 'trigger:', trigger);

        try {
          const notificationId = await Notifications.scheduleNotificationAsync({
            content,
            trigger,
          });
          
          if (notificationId) {
            console.log('Scheduled notification with ID:', notificationId);
            notificationIds.push(notificationId);
          } else {
            console.error('Notification scheduling returned null ID for day:', dayOfWeek);
          }
        } catch (dayError) {
          console.error('Error scheduling notification for day', dayOfWeek, ':', dayError);
        }
      }

      console.log('All notification IDs:', notificationIds);
      
      if (notificationIds.length === 0) {
        console.log('No notifications were scheduled - returning fallback ID');
        return `fallback-${reminder.id}-${Date.now()}`;
      }
      
      // Return the first notification ID as the primary identifier
      return notificationIds[0];
    } catch (error) {
      console.error('Error scheduling notification:', error);
      // Return a fallback ID to allow the reminder to be saved even if notifications fail
      return `fallback-${reminder.id}-${Date.now()}`;
    }
  }

  static async cancelReminder(notificationId: string): Promise<void> {
    if (Platform.OS === 'web') {
      console.log('Skipping notification cancellation on web for ID:', notificationId);
      return;
    }

    // Skip cancellation for fallback IDs
    if (notificationId.startsWith('fallback-') || notificationId.startsWith('web-mock-')) {
      console.log('Skipping cancellation for fallback/mock ID:', notificationId);
      return;
    }

    try {
      console.log('Canceling notification with ID:', notificationId);
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('Successfully canceled notification');
    } catch (error) {
      console.error('Error canceling notification:', error);
      // Don't throw error, just log it
    }
  }

  static async cancelAllReminders(): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    if (Platform.OS === 'web') {
      return [];
    }

    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      console.log('Currently scheduled notifications:', notifications.length);
      notifications.forEach((notif, index) => {
        console.log(`Notification ${index + 1}:`, {
          id: notif.identifier,
          title: notif.content.title,
          trigger: notif.trigger,
        });
      });
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  private static getNotificationBody(reminder: FastingReminder): string {
    switch (reminder.type) {
      case 'start_fast':
        return 'Time to start your fasting period. Stay hydrated and focused! 💪';
      case 'end_fast':
        return 'Your fasting window is complete! Time to break your fast with a nutritious meal. 🍽️';
      case 'custom':
        return 'Fasting reminder: Stay consistent with your intermittent fasting journey! 🎯';
      default:
        return 'Fasting reminder notification';
    }
  }

  static formatTime(time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  }

  static getDayName(dayIndex: number): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[dayIndex] || 'Unknown';
  }

  static getDayAbbreviation(dayIndex: number): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[dayIndex] || 'Unknown';
  }
}