import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAuthStore } from '../store/authStore';
import { RootStackParamList } from '../types';

type PaywallNavigationProp = StackNavigationProp<RootStackParamList, 'Paywall'>;

interface PlanOption {
  id: string;
  title: string;
  price: string;
  period: string;
  savings?: string;
  originalPrice?: string;
  popular?: boolean;
}

interface FeatureItem {
  text: string;
  included: boolean;
  proOnly?: boolean;
}

export default function PaywallScreen() {
  const theme = useTheme();
  const navigation = useNavigation<PaywallNavigationProp>();
  const { updateUser } = useAuthStore();
  
  const [selectedPlan, setSelectedPlan] = useState<string>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);

  const plans: PlanOption[] = [
    {
      id: 'monthly',
      title: 'Monthly',
      price: '$4.99',
      period: 'month',
    },
    {
      id: 'yearly',
      title: 'Annual',
      price: '$39.99',
      period: 'year',
      savings: 'Save 33%',
      originalPrice: '$59.88',
      popular: true,
    },
  ];

  const features: FeatureItem[] = [
    { text: 'Up to 10 items', included: true },
    { text: 'Basic OCR extraction', included: true },
    { text: 'Push notifications', included: true },
    { text: '1 claim packet per month', included: true },
    { text: 'Manual email forwarding', included: true },
    { text: 'Unlimited items', included: false, proOnly: true },
    { text: 'Advanced OCR & extraction', included: false, proOnly: true },
    { text: 'Email & SMS notifications', included: false, proOnly: true },
    { text: 'Unlimited claim packets', included: false, proOnly: true },
    { text: 'Bulk PDF import', included: false, proOnly: true },
    { text: 'Data export (CSV + files)', included: false, proOnly: true },
    { text: 'Priority customer support', included: false, proOnly: true },
  ];

  const handlePurchase = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate purchase process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update user to Pro plan
      updateUser({
        plan: 'pro',
        subscription_info: {
          active: true,
          expires_at: new Date(Date.now() + (selectedPlan === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
          plan_id: selectedPlan,
        },
      });
      
      Alert.alert(
        'Welcome to Pro!',
        'Your subscription has been activated. Enjoy unlimited access to all Claimr features!',
        [
          {
            text: 'Get Started',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Purchase Failed', 'There was an error processing your purchase. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestorePurchases = () => {
    Alert.alert('Restore Purchases', 'No previous purchases found.');
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
      alignItems: 'center',
    },
    headerIcon: {
      marginBottom: theme.spacing.md,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.colors.text,
      textAlign: 'center',
      marginBottom: theme.spacing.sm,
    },
    subtitle: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    plansContainer: {
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
    },
    plansTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
      textAlign: 'center',
    },
    planOptions: {
      gap: theme.spacing.md,
    },
    planCard: {
      borderRadius: theme.borderRadius.lg,
      borderWidth: 2,
      borderColor: theme.colors.border,
      padding: theme.spacing.lg,
      position: 'relative',
    },
    selectedPlan: {
      borderColor: theme.colors.primary,
    },
    popularBadge: {
      position: 'absolute',
      top: -10,
      left: theme.spacing.lg,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.lg,
    },
    popularText: {
      fontSize: 12,
      fontWeight: 'bold',
      color: '#FFFFFF',
    },
    planHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    planTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    planPrice: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.colors.primary,
    },
    planPeriod: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    planSavings: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: theme.spacing.xs,
    },
    originalPrice: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      textDecorationLine: 'line-through',
      marginRight: theme.spacing.xs,
    },
    savingsText: {
      fontSize: 14,
      color: theme.colors.success,
      fontWeight: '600',
    },
    featuresContainer: {
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.xl,
    },
    featuresTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.md,
    },
    featuresList: {
      gap: theme.spacing.sm,
    },
    featureItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: theme.spacing.xs,
    },
    featureIcon: {
      marginRight: theme.spacing.sm,
    },
    featureText: {
      fontSize: 14,
      color: theme.colors.text,
      flex: 1,
    },
    proFeatureText: {
      color: theme.colors.primary,
      fontWeight: '500',
    },
    freeSection: {
      marginBottom: theme.spacing.lg,
    },
    proSection: {
      backgroundColor: theme.colors.primary + '10',
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.primary + '30',
    },
    proSectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: theme.colors.primary,
      marginBottom: theme.spacing.sm,
    },
    actionsContainer: {
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
      gap: theme.spacing.md,
    },
    purchaseButton: {
      marginBottom: theme.spacing.sm,
    },
    restoreButton: {
      alignSelf: 'center',
    },
    restoreText: {
      fontSize: 14,
      color: theme.colors.primary,
      textDecorationLine: 'underline',
    },
    disclaimer: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 16,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#4F46E5', '#7C3AED']}
            style={[styles.headerIcon, { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' }]}
          >
            <Ionicons name="star" size={40} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.title}>Upgrade to Claimr Pro</Text>
          <Text style={styles.subtitle}>
            Unlock unlimited warranties, advanced features, and premium support
          </Text>
        </View>

        {/* Plan Selection */}
        <View style={styles.plansContainer}>
          <Text style={styles.plansTitle}>Choose Your Plan</Text>
          
          <View style={styles.planOptions}>
            {plans.map((plan) => (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  selectedPlan === plan.id && styles.selectedPlan,
                ]}
                onPress={() => setSelectedPlan(plan.id)}
              >
                {plan.popular && (
                  <LinearGradient
                    colors={['#4F46E5', '#7C3AED']}
                    style={styles.popularBadge}
                  >
                    <Text style={styles.popularText}>MOST POPULAR</Text>
                  </LinearGradient>
                )}
                
                <View style={styles.planHeader}>
                  <View>
                    <Text style={styles.planTitle}>{plan.title}</Text>
                    {plan.savings && (
                      <View style={styles.planSavings}>
                        {plan.originalPrice && (
                          <Text style={styles.originalPrice}>{plan.originalPrice}</Text>
                        )}
                        <Text style={styles.savingsText}>{plan.savings}</Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                    <Text style={styles.planPeriod}>/{plan.period}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Features Comparison */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Feature Comparison</Text>
          
          {/* Free Features */}
          <View style={styles.freeSection}>
            <View style={styles.featuresList}>
              {features.filter(f => f.included).map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={theme.colors.success}
                    style={styles.featureIcon}
                  />
                  <Text style={styles.featureText}>{feature.text}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Pro Features */}
          <View style={styles.proSection}>
            <Text style={styles.proSectionTitle}>Pro Features</Text>
            <View style={styles.featuresList}>
              {features.filter(f => f.proOnly).map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <Ionicons
                    name="star"
                    size={20}
                    color={theme.colors.primary}
                    style={styles.featureIcon}
                  />
                  <Text style={[styles.featureText, styles.proFeatureText]}>
                    {feature.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <Button
          title={`Start Free Trial - ${plans.find(p => p.id === selectedPlan)?.price}/${plans.find(p => p.id === selectedPlan)?.period}`}
          onPress={handlePurchase}
          loading={isProcessing}
          fullWidth
          style={styles.purchaseButton}
        />
        
        <TouchableOpacity style={styles.restoreButton} onPress={handleRestorePurchases}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.disclaimer}>
        Free trial for 7 days, then {plans.find(p => p.id === selectedPlan)?.price} {plans.find(p => p.id === selectedPlan)?.period}ly. 
        Cancel anytime. Terms and conditions apply.
      </Text>
    </SafeAreaView>
  );
}
