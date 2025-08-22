import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Item } from '../types';

export class NotificationService {
  // Request permission for notifications
  static async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Notification permission error:', error);
      return false;
    }
  }

  // Get notification token (for push notifications)
  static async getExpoPushToken(): Promise<string | null> {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#4F46E5',
        });
      }

      const token = await Notifications.getExpoPushTokenAsync();
      return token.data;
    } catch (error) {
      console.error('Push token error:', error);
      return null;
    }
  }

  // Schedule local notification for warranty expiry
  static async scheduleWarrantyReminder(item: Item, daysBeforeExpiry: number = 30): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.log('Notification permission not granted');
        return null;
      }

      // Find the earliest expiry date
      let earliestExpiry: Date | null = null;
      
      if (item.return_window) {
        const returnEnd = new Date(item.return_window.end_date);
        if (!earliestExpiry || returnEnd < earliestExpiry) {
          earliestExpiry = returnEnd;
        }
      }

      item.warranty_terms.forEach(warranty => {
        const warrantyEnd = new Date(warranty.end_date);
        if (!earliestExpiry || warrantyEnd < earliestExpiry) {
          earliestExpiry = warrantyEnd;
        }
      });

      if (!earliestExpiry) {
        console.log('No expiry date found for item');
        return null;
      }

      // Calculate notification date
      const notificationDate = new Date(earliestExpiry.getTime() - (daysBeforeExpiry * 24 * 60 * 60 * 1000));
      
      // Don't schedule if date is in the past
      if (notificationDate <= new Date()) {
        console.log('Notification date is in the past');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⚠️ Warranty Expiring Soon',
          body: `Your ${item.title} warranty expires in ${daysBeforeExpiry} days`,
          data: {
            itemId: item.id,
            type: 'warranty_expiry',
          },
          sound: true,
        },
        trigger: {
          date: notificationDate,
        },
      });

      console.log(`Scheduled notification ${notificationId} for ${item.title} on ${notificationDate.toLocaleDateString()}`);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  // Schedule return window reminder
  static async scheduleReturnReminder(item: Item, daysBeforeExpiry: number = 7): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      if (!item.return_window) {
        return null;
      }

      const returnEnd = new Date(item.return_window.end_date);
      const notificationDate = new Date(returnEnd.getTime() - (daysBeforeExpiry * 24 * 60 * 60 * 1000));
      
      if (notificationDate <= new Date()) {
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔄 Return Window Closing',
          body: `You have ${daysBeforeExpiry} days left to return ${item.title}`,
          data: {
            itemId: item.id,
            type: 'return_window',
          },
          sound: true,
        },
        trigger: {
          date: notificationDate,
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling return reminder:', error);
      return null;
    }
  }

  // Cancel a scheduled notification
  static async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  // Cancel all notifications for an item
  static async cancelItemNotifications(itemId: string): Promise<void> {
    try {
      const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
      const itemNotifications = scheduledNotifications.filter(
        notification => notification.content.data?.itemId === itemId
      );

      for (const notification of itemNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    } catch (error) {
      console.error('Error canceling item notifications:', error);
    }
  }

  // Get all scheduled notifications
  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Handle notification response (when user taps notification)
  static handleNotificationResponse(response: Notifications.NotificationResponse, navigate: any): void {
    const data = response.notification.request.content.data;
    
    if (data?.itemId && data?.type) {
      // Navigate to item detail
      navigate('ItemDetail', { itemId: data.itemId });
    }
  }

  // Send immediate notification (for testing)
  static async sendTestNotification(): Promise<void> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        console.log('No notification permission');
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🎉 Welcome to Claimr!',
          body: 'Your warranty tracker is ready to go. Start by adding your first item.',
          data: {
            type: 'welcome',
          },
        },
        trigger: null, // Immediate
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
    }
  }
}

// Mock Firebase Cloud Messaging service
export class FirebaseNotificationService {
  static async sendPushNotification(token: string, title: string, body: string, data?: any): Promise<void> {
    // In a real implementation, this would call Firebase Cloud Functions
    console.log('Would send push notification via Firebase:', { token, title, body, data });
  }

  static async subscribeToTopic(topic: string): Promise<void> {
    // Subscribe user to notification topics
    console.log('Would subscribe to Firebase topic:', topic);
  }

  static async unsubscribeFromTopic(topic: string): Promise<void> {
    // Unsubscribe user from notification topics
    console.log('Would unsubscribe from Firebase topic:', topic);
  }
}

// Mock email notification service
export class EmailNotificationService {
  static async sendEmail(to: string, subject: string, body: string): Promise<void> {
    // In a real implementation, this would call SendGrid, AWS SES, etc.
    console.log('Would send email notification:', { to, subject, body });
  }

  static async sendWarrantyExpiryEmail(email: string, item: Item): Promise<void> {
    const subject = `Warranty expiring soon: ${item.title}`;
    const body = `Your warranty for ${item.title} (purchased from ${item.merchant}) is expiring soon. Please check your Claimr app for more details.`;
    
    await this.sendEmail(email, subject, body);
  }
}

// Mock SMS notification service  
export class SMSNotificationService {
  static async sendSMS(to: string, message: string): Promise<void> {
    // In a real implementation, this would call Twilio, AWS SNS, etc.
    console.log('Would send SMS notification:', { to, message });
  }

  static async sendWarrantyExpirySMS(phone: string, item: Item): Promise<void> {
    const message = `Claimr Alert: Your ${item.title} warranty expires soon. Check the app for details.`;
    await this.sendSMS(phone, message);
  }
}
