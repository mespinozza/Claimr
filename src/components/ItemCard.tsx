import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ItemCardProps } from '../types';
import { useTheme } from '../utils/theme';

export default function ItemCard({
  item,
  onPress,
  showStatus = true,
  compact = false,
}: ItemCardProps) {
  const theme = useTheme();

  const getStatusColor = () => {
    switch (item.status) {
      case 'in_return':
        return theme.colors.warning;
      case 'under_warranty':
        return theme.colors.success;
      case 'expired':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusText = () => {
    switch (item.status) {
      case 'in_return':
        return 'Return Window';
      case 'under_warranty':
        return 'Under Warranty';
      case 'expired':
        return 'Expired';
      default:
        return item.status;
    }
  };

  const getTimeUntilExpiry = () => {
    const today = new Date();
    let expiryDate: Date | null = null;

    // Check return window first
    if (item.return_window && new Date(item.return_window.end_date) > today) {
      expiryDate = new Date(item.return_window.end_date);
    } else if (item.warranty_terms.length > 0) {
      // Find the latest warranty expiry
      const latestWarranty = item.warranty_terms.reduce((latest, current) => {
        return new Date(current.end_date) > new Date(latest.end_date) ? current : latest;
      });
      expiryDate = new Date(latestWarranty.end_date);
    }

    if (!expiryDate || expiryDate <= today) {
      return null;
    }

    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} left`;
    } else if (diffDays <= 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks !== 1 ? 's' : ''} left`;
    } else if (diffDays <= 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months !== 1 ? 's' : ''} left`;
    } else {
      const years = Math.floor(diffDays / 365);
      return `${years} year${years !== 1 ? 's' : ''} left`;
    }
  };

  const getCategoryIcon = () => {
    switch (item.category) {
      case 'Electronics':
        return 'phone-portrait-outline';
      case 'Appliances':
        return 'home-outline';
      case 'Tools':
        return 'hammer-outline';
      case 'Furniture':
        return 'bed-outline';
      case 'Accessories':
        return 'watch-outline';
      case 'Tickets':
        return 'ticket-outline';
      case 'Travel':
        return 'airplane-outline';
      case 'Gift Cards':
        return 'card-outline';
      default:
        return 'cube-outline';
    }
  };

  const styles = StyleSheet.create({
    card: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.lg,
      padding: compact ? theme.spacing.sm : theme.spacing.md,
      marginBottom: theme.spacing.sm,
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
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.xs,
    },
    categoryIcon: {
      marginRight: theme.spacing.xs,
    },
    title: {
      fontSize: compact ? 14 : 16,
      fontWeight: '600',
      color: theme.colors.text,
      flex: 1,
    },
    merchant: {
      fontSize: compact ? 12 : 14,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
    details: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: showStatus ? theme.spacing.xs : 0,
    },
    price: {
      fontSize: compact ? 14 : 16,
      fontWeight: '600',
      color: theme.colors.text,
    },
    date: {
      fontSize: compact ? 12 : 14,
      color: theme.colors.textSecondary,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    statusText: {
      fontSize: 12,
      fontWeight: '500',
      marginLeft: theme.spacing.xs / 2,
    },
    timeLeft: {
      fontSize: 12,
      fontStyle: 'italic',
      color: theme.colors.textSecondary,
    },
  });

  const timeLeft = getTimeUntilExpiry();

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Ionicons
          name={getCategoryIcon() as keyof typeof Ionicons.glyphMap}
          size={compact ? 16 : 20}
          color={theme.colors.primary}
          style={styles.categoryIcon}
        />
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
      </View>

      <Text style={styles.merchant} numberOfLines={1}>
        {item.merchant}
      </Text>

      <View style={styles.details}>
        <Text style={styles.price}>
          {item.currency === 'USD' ? '$' : ''}{item.price.toLocaleString()}
        </Text>
        <Text style={styles.date}>
          {item.purchase_date.toLocaleDateString()}
        </Text>
      </View>

      {showStatus && (
        <View style={styles.statusContainer}>
          <View style={styles.status}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: getStatusColor(),
              }}
            />
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getStatusText()}
            </Text>
          </View>
          {timeLeft && (
            <Text style={styles.timeLeft}>{timeLeft}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
