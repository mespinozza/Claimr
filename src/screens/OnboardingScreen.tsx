import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import PagerView from 'react-native-pager-view';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { RootStackParamList } from '../types';

type OnboardingNavigationProp = StackNavigationProp<RootStackParamList, 'Onboarding'>;

const { width, height } = Dimensions.get('window');

interface OnboardingPage {
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  permission?: 'camera' | 'notifications';
}

const onboardingPages: OnboardingPage[] = [
  {
    title: 'Welcome to Claimr',
    description: 'Never lose a warranty again. Capture, organize, and track all your warranties in one place.',
    icon: 'shield-checkmark',
    color: '#4F46E5',
  },
  {
    title: 'Scan & Capture',
    description: 'Quickly scan receipts and warranty documents with your camera. Our AI extracts all the important details.',
    icon: 'camera',
    color: '#7C3AED',
    permission: 'camera',
  },
  {
    title: 'Never Miss a Deadline',
    description: 'Get timely reminders before your warranties expire and return windows close.',
    icon: 'notifications',
    color: '#EC4899',
    permission: 'notifications',
  },
  {
    title: 'One-Click Claims',
    description: 'Generate complete claim packets with all necessary documents and instructions.',
    icon: 'document-text',
    color: '#10B981',
  },
];

export default function OnboardingScreen() {
  const theme = useTheme();
  const navigation = useNavigation<OnboardingNavigationProp>();
  const pagerRef = useRef<PagerView>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [permissions, setPermissions] = useState({
    camera: false,
    notifications: false,
  });

  const handlePermissionRequest = async (type: 'camera' | 'notifications') => {
    try {
      if (type === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        setPermissions(prev => ({ ...prev, camera: status === 'granted' }));
        
        if (status !== 'granted') {
          Alert.alert(
            'Camera Permission',
            'Camera access is required to scan receipts. You can enable this later in Settings.',
            [{ text: 'OK' }]
          );
        }
      } else if (type === 'notifications') {
        const { status } = await Notifications.requestPermissionsAsync();
        setPermissions(prev => ({ ...prev, notifications: status === 'granted' }));
        
        if (status !== 'granted') {
          Alert.alert(
            'Notification Permission',
            'Notifications help you stay on top of warranty deadlines. You can enable this later in Settings.',
            [{ text: 'OK' }]
          );
        }
      }
    } catch (error) {
      console.error('Permission request error:', error);
    }
  };

  const nextPage = () => {
    if (currentPage < onboardingPages.length - 1) {
      pagerRef.current?.setPage(currentPage + 1);
    } else {
      navigation.navigate('Auth');
    }
  };

  const skipOnboarding = () => {
    navigation.navigate('Auth');
  };

  const renderPage = (page: OnboardingPage, index: number) => {
    const isCurrentPage = index === currentPage;
    const hasPermission = page.permission ? permissions[page.permission] : true;

    return (
      <View key={index} style={styles.page}>
        <LinearGradient
          colors={[page.color, page.color + '80']}
          style={styles.iconContainer}
        >
          <Ionicons
            name={page.icon}
            size={64}
            color="#FFFFFF"
          />
        </LinearGradient>

        <Text style={[styles.title, { color: theme.colors.text }]}>
          {page.title}
        </Text>

        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {page.description}
        </Text>

        {page.permission && (
          <View style={styles.permissionContainer}>
            <Button
              title={
                hasPermission
                  ? `✓ ${page.permission === 'camera' ? 'Camera' : 'Notifications'} Enabled`
                  : `Enable ${page.permission === 'camera' ? 'Camera' : 'Notifications'}`
              }
              onPress={() => handlePermissionRequest(page.permission!)}
              variant={hasPermission ? 'secondary' : 'primary'}
              disabled={hasPermission}
              style={styles.permissionButton}
            />
          </View>
        )}
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    pager: {
      flex: 1,
    },
    page: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    iconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.xl,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: theme.spacing.md,
    },
    description: {
      fontSize: 16,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: theme.spacing.xl,
    },
    permissionContainer: {
      width: '100%',
      marginTop: theme.spacing.lg,
    },
    permissionButton: {
      marginBottom: theme.spacing.md,
    },
    footer: {
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.lg,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: theme.spacing.lg,
    },
    paginationDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginHorizontal: 4,
    },
    buttonContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    skipButton: {
      padding: theme.spacing.sm,
    },
    skipText: {
      fontSize: 16,
      color: theme.colors.textSecondary,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageSelected={(e) => setCurrentPage(e.nativeEvent.position)}
      >
        {onboardingPages.map((page, index) => (
          <View key={index}>
            {renderPage(page, index)}
          </View>
        ))}
      </PagerView>

      <View style={styles.footer}>
        {/* Pagination dots */}
        <View style={styles.pagination}>
          {onboardingPages.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                {
                  backgroundColor:
                    index === currentPage
                      ? theme.colors.primary
                      : theme.colors.border,
                },
              ]}
            />
          ))}
        </View>

        {/* Navigation buttons */}
        <View style={styles.buttonContainer}>
          <Button
            title="Skip"
            onPress={skipOnboarding}
            variant="outline"
            size="small"
          />
          
          <Button
            title={currentPage === onboardingPages.length - 1 ? 'Get Started' : 'Next'}
            onPress={nextPage}
            variant="primary"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  permissionContainer: {
    width: '100%',
    marginTop: 24,
  },
  permissionButton: {
    marginBottom: 16,
  },
  footer: {
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
