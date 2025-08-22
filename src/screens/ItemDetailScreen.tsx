import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAppStore } from '../store/appStore';
import { RootStackParamList } from '../types';

type ItemDetailNavigationProp = StackNavigationProp<RootStackParamList, 'ItemDetail'>;
type ItemDetailRouteProp = RouteProp<RootStackParamList, 'ItemDetail'>;

export default function ItemDetailScreen() {
  const theme = useTheme();
  const navigation = useNavigation<ItemDetailNavigationProp>();
  const route = useRoute<ItemDetailRouteProp>();
  const { getItem, deleteItem } = useAppStore();
  
  const item = getItem(route.params.itemId);

  if (!item) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color={theme.colors.error} />
          <Text style={styles.errorText}>Item not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleGenerateClaimPacket = () => {
    navigation.navigate('ClaimPacket', { itemId: item.id });
  };

  const handleDeleteItem = () => {
    Alert.alert(
      'Delete Item',
      'Are you sure you want to delete this item? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteItem(item.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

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
        return 'Return Window Open';
      case 'under_warranty':
        return 'Under Warranty';
      case 'expired':
        return 'Warranty Expired';
      default:
        return item.status;
    }
  };

  const getTimeRemaining = () => {
    const today = new Date();
    
    // Check return window first
    if (item.return_window && new Date(item.return_window.end_date) > today) {
      const days = Math.ceil((new Date(item.return_window.end_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return `${days} day${days !== 1 ? 's' : ''} left to return`;
    }
    
    // Check warranty
    if (item.warranty_terms.length > 0) {
      const latestWarranty = item.warranty_terms.reduce((latest, current) => {
        return new Date(current.end_date) > new Date(latest.end_date) ? current : latest;
      });
      
      const days = Math.ceil((new Date(latestWarranty.end_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (days > 0) {
        if (days <= 30) {
          return `${days} day${days !== 1 ? 's' : ''} left on warranty`;
        } else if (days <= 365) {
          const months = Math.floor(days / 30);
          return `${months} month${months !== 1 ? 's' : ''} left on warranty`;
        } else {
          const years = Math.floor(days / 365);
          return `${years} year${years !== 1 ? 's' : ''} left on warranty`;
        }
      }
    }
    
    return null;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    errorContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.xl,
    },
    errorText: {
      fontSize: 18,
      color: theme.colors.error,
      marginTop: theme.spacing.md,
    },
    content: {
      flex: 1,
    },
    header: {
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    merchant: {
      fontSize: 18,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    statusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: theme.spacing.xs,
    },
    statusText: {
      fontSize: 16,
      fontWeight: '600',
      flex: 1,
    },
    timeRemaining: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      fontStyle: 'italic',
    },
    priceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.sm,
    },
    price: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginRight: theme.spacing.sm,
    },
    purchaseDate: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    section: {
      padding: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: theme.spacing.xs,
    },
    detailLabel: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      flex: 1,
    },
    detailValue: {
      fontSize: 14,
      color: theme.colors.text,
      fontWeight: '500',
      flex: 2,
      textAlign: 'right',
    },
    warrantyCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    warrantyType: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
      textTransform: 'capitalize',
    },
    warrantyDates: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    filesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.sm,
    },
    fileCard: {
      width: 80,
      height: 80,
      borderRadius: theme.borderRadius.md,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fileIcon: {
      marginBottom: theme.spacing.xs / 2,
    },
    fileType: {
      fontSize: 10,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    actionsContainer: {
      padding: theme.spacing.lg,
      gap: theme.spacing.md,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.spacing.md,
      borderRadius: theme.borderRadius.md,
      borderWidth: 1,
    },
    primaryAction: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    secondaryAction: {
      backgroundColor: 'transparent',
      borderColor: theme.colors.border,
    },
    destructiveAction: {
      backgroundColor: 'transparent',
      borderColor: theme.colors.error,
    },
    actionIcon: {
      marginRight: theme.spacing.sm,
    },
    actionText: {
      fontSize: 16,
      fontWeight: '600',
    },
    primaryActionText: {
      color: '#FFFFFF',
    },
    secondaryActionText: {
      color: theme.colors.text,
    },
    destructiveActionText: {
      color: theme.colors.error,
    },
  });

  const timeRemaining = getTimeRemaining();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.merchant}>{item.merchant}</Text>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {getStatusText()}
            </Text>
          </View>
          
          {timeRemaining && (
            <Text style={styles.timeRemaining}>{timeRemaining}</Text>
          )}
          
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {item.currency === 'USD' ? '$' : ''}{item.price.toLocaleString()}
            </Text>
            <Text style={styles.purchaseDate}>
              Purchased {item.purchase_date.toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>{item.category}</Text>
          </View>
          
          {item.model && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Model</Text>
              <Text style={styles.detailValue}>{item.model}</Text>
            </View>
          )}
          
          {item.serial && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Serial Number</Text>
              <Text style={styles.detailValue}>{item.serial}</Text>
            </View>
          )}
          
          {item.return_window && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Return Window</Text>
              <Text style={styles.detailValue}>
                Until {item.return_window.end_date.toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>

        {/* Warranty Information */}
        {item.warranty_terms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Warranty</Text>
            
            {item.warranty_terms.map((warranty, index) => (
              <View key={index} style={styles.warrantyCard}>
                <Text style={styles.warrantyType}>
                  {warranty.type.replace('_', ' ')} Warranty
                </Text>
                <Text style={styles.warrantyDates}>
                  {warranty.start_date.toLocaleDateString()} - {warranty.end_date.toLocaleDateString()}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Files */}
        {item.files.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Documents</Text>
            
            <View style={styles.filesContainer}>
              {item.files.map((file, index) => (
                <TouchableOpacity key={index} style={styles.fileCard}>
                  <Ionicons
                    name={
                      file.type === 'receipt' ? 'receipt' :
                      file.type === 'warranty' ? 'document-text' :
                      file.type === 'serial_photo' ? 'camera' :
                      'document'
                    }
                    size={24}
                    color={theme.colors.primary}
                    style={styles.fileIcon}
                  />
                  <Text style={styles.fileType}>
                    {file.type.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Notes */}
        {item.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={[styles.detailValue, { textAlign: 'left' }]}>{item.notes}</Text>
          </View>
        )}
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryAction]}
          onPress={handleGenerateClaimPacket}
        >
          <Ionicons name="document-text" size={20} color="#FFFFFF" style={styles.actionIcon} />
          <Text style={[styles.actionText, styles.primaryActionText]}>
            Generate Claim Packet
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryAction]}
          onPress={() => Alert.alert('Edit Item', 'Feature coming soon!')}
        >
          <Ionicons name="create" size={20} color={theme.colors.text} style={styles.actionIcon} />
          <Text style={[styles.actionText, styles.secondaryActionText]}>
            Edit Item
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.destructiveAction]}
          onPress={handleDeleteItem}
        >
          <Ionicons name="trash" size={20} color={theme.colors.error} style={styles.actionIcon} />
          <Text style={[styles.actionText, styles.destructiveActionText]}>
            Delete Item
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
