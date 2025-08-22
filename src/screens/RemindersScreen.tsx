import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { useTheme } from '../utils/theme';
import { useAppStore } from '../store/appStore';
import { Item, RootStackParamList } from '../types';

type RemindersNavigationProp = StackNavigationProp<RootStackParamList>;

interface ReminderItem {
  id: string;
  item: Item;
  type: 'return' | 'warranty' | 'health_check';
  date: Date;
  daysUntil: number;
  urgency: 'critical' | 'warning' | 'info';
}

export default function RemindersScreen() {
  const theme = useTheme();
  const navigation = useNavigation<RemindersNavigationProp>();
  const { items } = useAppStore();
  
  const [reminders, setReminders] = useState<ReminderItem[]>([]);

  useEffect(() => {
    generateReminders();
  }, [items]);

  const generateReminders = () => {
    const today = new Date();
    const remindersList: ReminderItem[] = [];

    items.forEach(item => {
      // Return window reminders
      if (item.return_window) {
        const returnEnd = new Date(item.return_window.end_date);
        const daysUntilReturn = Math.ceil((returnEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilReturn > 0 && daysUntilReturn <= 30) {
          remindersList.push({
            id: `return_${item.id}`,
            item,
            type: 'return',
            date: returnEnd,
            daysUntil: daysUntilReturn,
            urgency: daysUntilReturn <= 3 ? 'critical' : daysUntilReturn <= 7 ? 'warning' : 'info',
          });
        }
      }

      // Warranty expiration reminders
      item.warranty_terms.forEach((warranty, index) => {
        const warrantyEnd = new Date(warranty.end_date);
        const daysUntilWarranty = Math.ceil((warrantyEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilWarranty > 0 && daysUntilWarranty <= 90) {
          remindersList.push({
            id: `warranty_${item.id}_${index}`,
            item,
            type: 'warranty',
            date: warrantyEnd,
            daysUntil: daysUntilWarranty,
            urgency: daysUntilWarranty <= 7 ? 'critical' : daysUntilWarranty <= 30 ? 'warning' : 'info',
          });
        }
      });

      // Health check reminders (mid-term for high-value items)
      if (item.price > 500 && item.category === 'Electronics') {
        const purchaseDate = new Date(item.purchase_date);
        const sixMonthsAfterPurchase = new Date(purchaseDate.getTime() + 6 * 30 * 24 * 60 * 60 * 1000);
        const daysUntilHealthCheck = Math.ceil((sixMonthsAfterPurchase.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysUntilHealthCheck > 0 && daysUntilHealthCheck <= 7) {
          remindersList.push({
            id: `health_${item.id}`,
            item,
            type: 'health_check',
            date: sixMonthsAfterPurchase,
            daysUntil: daysUntilHealthCheck,
            urgency: 'info',
          });
        }
      }
    });

    // Sort by urgency and days until
    remindersList.sort((a, b) => {
      const urgencyOrder = { critical: 0, warning: 1, info: 2 };
      if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
        return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
      }
      return a.daysUntil - b.daysUntil;
    });

    setReminders(remindersList);
  };

  const handleItemPress = (itemId: string) => {
    navigation.navigate('ItemDetail', { itemId });
  };

  const handleDismissReminder = (reminderId: string) => {
    Alert.alert(
      'Dismiss Reminder',
      'Are you sure you want to dismiss this reminder?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Dismiss', 
          style: 'destructive',
          onPress: () => {
            setReminders(prev => prev.filter(r => r.id !== reminderId));
          }
        },
      ]
    );
  };

  const getUrgencyColor = (urgency: ReminderItem['urgency']) => {
    switch (urgency) {
      case 'critical':
        return theme.colors.error;
      case 'warning':
        return theme.colors.warning;
      case 'info':
        return theme.colors.info;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getReminderIcon = (type: ReminderItem['type']) => {
    switch (type) {
      case 'return':
        return 'return-up-back';
      case 'warranty':
        return 'shield-checkmark';
      case 'health_check':
        return 'medical';
      default:
        return 'notifications';
    }
  };

  const getReminderTitle = (reminder: ReminderItem) => {
    switch (reminder.type) {
      case 'return':
        return 'Return Window Ending';
      case 'warranty':
        return 'Warranty Expiring';
      case 'health_check':
        return 'Health Check Recommended';
      default:
        return 'Reminder';
    }
  };

  const getReminderDescription = (reminder: ReminderItem) => {
    switch (reminder.type) {
      case 'return':
        return `You have ${reminder.daysUntil} day${reminder.daysUntil !== 1 ? 's' : ''} left to return this item`;
      case 'warranty':
        return `Warranty expires in ${reminder.daysUntil} day${reminder.daysUntil !== 1 ? 's' : ''}`;
      case 'health_check':
        return 'Consider checking device condition and performance';
      default:
        return '';
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xs,
    },
    content: {
      flex: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
    },
    reminderCard: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderLeftWidth: 4,
    },
    reminderHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    reminderIcon: {
      marginRight: theme.spacing.sm,
    },
    reminderTypeText: {
      fontSize: 14,
      fontWeight: '600',
      flex: 1,
    },
    dismissButton: {
      padding: theme.spacing.xs,
    },
    itemInfo: {
      marginBottom: theme.spacing.sm,
    },
    itemTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs / 2,
    },
    itemMerchant: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    reminderDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    reminderDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      flex: 1,
    },
    daysText: {
      fontSize: 16,
      fontWeight: 'bold',
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.xl,
    },
    emptyIcon: {
      marginBottom: theme.spacing.md,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    emptyDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });

  const renderReminder = ({ item: reminder }: { item: ReminderItem }) => {
    const urgencyColor = getUrgencyColor(reminder.urgency);
    
    return (
      <TouchableOpacity
        style={[styles.reminderCard, { borderLeftColor: urgencyColor }]}
        onPress={() => handleItemPress(reminder.item.id)}
      >
        <View style={styles.reminderHeader}>
          <Ionicons
            name={getReminderIcon(reminder.type) as keyof typeof Ionicons.glyphMap}
            size={20}
            color={urgencyColor}
            style={styles.reminderIcon}
          />
          <Text style={[styles.reminderTypeText, { color: urgencyColor }]}>
            {getReminderTitle(reminder)}
          </Text>
          <TouchableOpacity
            style={styles.dismissButton}
            onPress={() => handleDismissReminder(reminder.id)}
          >
            <Ionicons name="close" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle}>{reminder.item.title}</Text>
          <Text style={styles.itemMerchant}>{reminder.item.merchant}</Text>
        </View>

        <View style={styles.reminderDetails}>
          <Text style={styles.reminderDescription}>
            {getReminderDescription(reminder)}
          </Text>
          <Text style={[styles.daysText, { color: urgencyColor }]}>
            {reminder.daysUntil}d
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons
        name="notifications-off"
        size={64}
        color={theme.colors.textSecondary}
        style={styles.emptyIcon}
      />
      <Text style={styles.emptyTitle}>No upcoming reminders</Text>
      <Text style={styles.emptyDescription}>
        All your warranties and return windows are looking good!
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>
          {reminders.length} upcoming reminder{reminders.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <View style={styles.content}>
        <FlatList
          data={reminders}
          renderItem={renderReminder}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={EmptyState}
        />
      </View>
    </SafeAreaView>
  );
}
