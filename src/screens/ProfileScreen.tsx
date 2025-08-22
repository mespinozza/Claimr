import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { RootStackParamList } from '../types';

type ProfileNavigationProp = StackNavigationProp<RootStackParamList>;

interface SettingItemProps {
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  isDestructive?: boolean;
}

function SettingItem({ title, subtitle, icon, onPress, rightElement, isDestructive }: SettingItemProps) {
  const theme = useTheme();
  
  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      backgroundColor: theme.colors.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    iconContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: isDestructive ? theme.colors.error + '20' : theme.colors.primary + '20',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.md,
    },
    content: {
      flex: 1,
    },
    title: {
      fontSize: 16,
      fontWeight: '500',
      color: isDestructive ? theme.colors.error : theme.colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    rightElement: {
      marginLeft: theme.spacing.md,
    },
    chevron: {
      marginLeft: theme.spacing.xs,
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} disabled={!onPress}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={icon}
          size={18}
          color={isDestructive ? theme.colors.error : theme.colors.primary}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={styles.rightElement}>
        {rightElement}
        {onPress && !rightElement && (
          <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} style={styles.chevron} />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const navigation = useNavigation<ProfileNavigationProp>();
  const { user, logout, updateUser } = useAuthStore();
  const { items } = useAppStore();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: logout
        },
      ]
    );
  };

  const handleUpgradeToPro = () => {
    navigation.navigate('Paywall');
  };

  const handleNotificationToggle = (enabled: boolean) => {
    if (user) {
      updateUser({
        notification_prefs: {
          ...user.notification_prefs,
          push: enabled,
        }
      });
    }
  };

  const handleEmailNotificationToggle = (enabled: boolean) => {
    if (user) {
      updateUser({
        notification_prefs: {
          ...user.notification_prefs,
          email: enabled,
        }
      });
    }
  };

  const handleSMSNotificationToggle = (enabled: boolean) => {
    if (user) {
      updateUser({
        notification_prefs: {
          ...user.notification_prefs,
          sms: enabled,
        }
      });
    }
  };

  const getItemStats = () => {
    const totalValue = items.reduce((sum, item) => sum + item.price, 0);
    const activeWarranties = items.filter(item => item.status === 'under_warranty').length;
    
    return { totalValue, activeWarranties, totalItems: items.length };
  };

  const stats = getItemStats();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.md,
    },
    name: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: theme.spacing.xs,
    },
    email: {
      fontSize: 16,
      color: '#FFFFFF',
      opacity: 0.9,
      marginBottom: theme.spacing.sm,
    },
    planBadge: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      backgroundColor: '#FFFFFF',
      borderRadius: theme.borderRadius.lg,
    },
    planText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.primary,
      textTransform: 'uppercase',
    },
    statsContainer: {
      flexDirection: 'row',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.lg,
      backgroundColor: theme.colors.background,
    },
    statCard: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: theme.spacing.md,
      marginHorizontal: theme.spacing.xs,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    statNumber: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs / 2,
    },
    statLabel: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    section: {
      marginTop: theme.spacing.lg,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
    },
    upgradeContainer: {
      margin: theme.spacing.lg,
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.primary + '10',
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    upgradeTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    upgradeDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={theme.colors.primary} />
          </View>
          <Text style={styles.name}>
            {user?.email?.split('@')[0] || 'User'}
          </Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.planBadge}>
            <Text style={styles.planText}>
              {user?.plan === 'pro' ? 'Pro Plan' : 'Free Plan'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalItems}</Text>
            <Text style={styles.statLabel}>Total Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.activeWarranties}</Text>
            <Text style={styles.statLabel}>Active Warranties</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>${stats.totalValue.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Total Value</Text>
          </View>
        </View>

        {/* Upgrade to Pro */}
        {user?.plan === 'free' && (
          <View style={styles.upgradeContainer}>
            <Text style={styles.upgradeTitle}>Upgrade to Pro</Text>
            <Text style={styles.upgradeDescription}>
              Unlock unlimited items, advanced reminders, and more features.
            </Text>
            <Button
              title="Upgrade Now"
              onPress={handleUpgradeToPro}
              variant="primary"
              size="small"
            />
          </View>
        )}

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <SettingItem
            title="Push Notifications"
            subtitle="Get reminders on your device"
            icon="notifications"
            rightElement={
              <Switch
                value={user?.notification_prefs?.push || false}
                onValueChange={handleNotificationToggle}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <SettingItem
            title="Email Notifications"
            subtitle="Receive reminders via email"
            icon="mail"
            rightElement={
              <Switch
                value={user?.notification_prefs?.email || false}
                onValueChange={handleEmailNotificationToggle}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
          <SettingItem
            title="SMS Notifications"
            subtitle="Get text message reminders (Pro only)"
            icon="chatbubble"
            rightElement={
              <Switch
                value={user?.notification_prefs?.sms || false}
                onValueChange={handleSMSNotificationToggle}
                disabled={user?.plan !== 'pro'}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor="#FFFFFF"
              />
            }
          />
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Privacy</Text>
          <SettingItem
            title="Export Data"
            subtitle="Download all your data"
            icon="download"
            onPress={() => Alert.alert('Export Data', 'Feature coming soon!')}
          />
          <SettingItem
            title="Delete Account"
            subtitle="Permanently delete your account"
            icon="trash"
            isDestructive
            onPress={() => Alert.alert('Delete Account', 'Feature coming soon!')}
          />
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <SettingItem
            title="Help & FAQ"
            subtitle="Get help with Claimr"
            icon="help-circle"
            onPress={() => Alert.alert('Help', 'Feature coming soon!')}
          />
          <SettingItem
            title="Contact Support"
            subtitle="Get in touch with our team"
            icon="chatbubbles"
            onPress={() => Alert.alert('Contact', 'Feature coming soon!')}
          />
          <SettingItem
            title="Privacy Policy"
            subtitle="Read our privacy policy"
            icon="shield-checkmark"
            onPress={() => Alert.alert('Privacy', 'Feature coming soon!')}
          />
        </View>

        {/* Account */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <SettingItem
            title="Sign Out"
            subtitle="Sign out of your account"
            icon="log-out"
            onPress={handleLogout}
            isDestructive
          />
        </View>

        <View style={{ height: theme.spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}
