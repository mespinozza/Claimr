import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import ItemCard from '../components/ItemCard';
import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { Item, RootStackParamList, MainTabParamList } from '../types';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  StackNavigationProp<RootStackParamList>
>;

interface QuickActionProps {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  color: string;
}

function QuickAction({ title, icon, onPress, color }: QuickActionProps) {
  const theme = useTheme();
  
  return (
    <TouchableOpacity style={[styles.quickAction, { borderColor: theme.colors.border }]} onPress={onPress}>
      <View style={[styles.quickActionIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#FFFFFF" />
      </View>
      <Text style={[styles.quickActionText, { color: theme.colors.text }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<HomeNavigationProp>();
  const { user } = useAuthStore();
  const { items, initializeMockData, isLoading } = useAppStore();
  
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Initialize mock data on first load
    if (items.length === 0) {
      initializeMockData();
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Get items that need attention
  const getUpcomingExpirations = (): Item[] => {
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    return items.filter(item => {
      // Check return window
      if (item.return_window && new Date(item.return_window.end_date) <= thirtyDaysFromNow && new Date(item.return_window.end_date) > today) {
        return true;
      }
      
      // Check warranty expiration
      const upcomingWarranties = item.warranty_terms.filter(warranty => {
        const expiryDate = new Date(warranty.end_date);
        return expiryDate <= thirtyDaysFromNow && expiryDate > today;
      });
      
      return upcomingWarranties.length > 0;
    }).sort((a, b) => {
      // Sort by earliest expiry date
      const getEarliestExpiry = (item: Item) => {
        const dates: Date[] = [];
        
        if (item.return_window) {
          dates.push(new Date(item.return_window.end_date));
        }
        
        item.warranty_terms.forEach(warranty => {
          dates.push(new Date(warranty.end_date));
        });
        
        return Math.min(...dates.map(date => date.getTime()));
      };
      
      return getEarliestExpiry(a) - getEarliestExpiry(b);
    });
  };

  const getRecentlyAdded = (): Item[] => {
    return [...items]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);
  };

  const handleAddItem = () => {
    navigation.navigate('AddItem', {});
  };

  const handleItemPress = (itemId: string) => {
    navigation.navigate('ItemDetail', { itemId });
  };

  const upcomingExpirations = getUpcomingExpirations();
  const recentlyAdded = getRecentlyAdded();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.primary,
    },
    greeting: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: theme.spacing.xs,
    },
    subtitle: {
      fontSize: 16,
      color: '#FFFFFF',
      opacity: 0.9,
    },
    content: {
      flex: 1,
    },
    quickActions: {
      flexDirection: 'row',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      justifyContent: 'space-between',
    },
    quickAction: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      marginHorizontal: theme.spacing.xs,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      backgroundColor: theme.colors.surface,
    },
    quickActionIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.xs,
    },
    quickActionText: {
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
    section: {
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    seeAllText: {
      fontSize: 14,
      color: theme.colors.primary,
      fontWeight: '600',
    },
    emptyState: {
      alignItems: 'center',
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
      marginBottom: theme.spacing.lg,
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      justifyContent: 'space-between',
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.lg,
      marginHorizontal: theme.spacing.xs,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    statNumber: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.primary,
      marginBottom: theme.spacing.xs / 2,
    },
    statLabel: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getItemStats = () => {
    const inReturn = items.filter(item => item.status === 'in_return').length;
    const underWarranty = items.filter(item => item.status === 'under_warranty').length;
    const expired = items.filter(item => item.status === 'expired').length;
    
    return { inReturn, underWarranty, expired };
  };

  const stats = getItemStats();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {getGreeting()}{user?.email ? `, ${user.email.split('@')[0]}` : ''}!
        </Text>
        <Text style={styles.subtitle}>
          {items.length} item{items.length !== 1 ? 's' : ''} tracked
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <QuickAction
            title="Scan Receipt"
            icon="camera"
            onPress={handleAddItem}
            color="#4F46E5"
          />
          <QuickAction
            title="Upload File"
            icon="document-attach"
            onPress={handleAddItem}
            color="#7C3AED"
          />
          <QuickAction
            title="Library"
            icon="library"
            onPress={() => navigation.navigate('Library')}
            color="#EC4899"
          />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.inReturn}</Text>
            <Text style={styles.statLabel}>Return Window</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.underWarranty}</Text>
            <Text style={styles.statLabel}>Under Warranty</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.expired}</Text>
            <Text style={styles.statLabel}>Expired</Text>
          </View>
        </View>

        {/* Upcoming Expirations */}
        {upcomingExpirations.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Expiring Soon</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Reminders')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>
            
            {upcomingExpirations.slice(0, 3).map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onPress={() => handleItemPress(item.id)}
                showStatus={true}
              />
            ))}
          </View>
        )}

        {/* Recently Added */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently Added</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Library')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          
          {recentlyAdded.length > 0 ? (
            recentlyAdded.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onPress={() => handleItemPress(item.id)}
                showStatus={true}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons
                name="receipt-outline"
                size={64}
                color={theme.colors.textSecondary}
                style={styles.emptyIcon}
              />
              <Text style={styles.emptyTitle}>No items yet</Text>
              <Text style={styles.emptyDescription}>
                Start by scanning your first receipt or warranty document
              </Text>
              <Button
                title="Add Your First Item"
                onPress={handleAddItem}
                variant="primary"
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#4F46E5',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#F8FAFC',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  seeAllText: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
});
