import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAppStore } from '../store/appStore';
import { RootStackParamList } from '../types';

type ClaimPacketRouteProp = RouteProp<RootStackParamList, 'ClaimPacket'>;

export default function ClaimPacketScreen() {
  const theme = useTheme();
  const route = useRoute<ClaimPacketRouteProp>();
  const { getItem } = useAppStore();
  
  const [isGenerating, setIsGenerating] = useState(false);
  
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

  const generatePDF = async () => {
    setIsGenerating(true);
    
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Warranty Claim Packet - ${item.title}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              color: #333;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #4F46E5; 
              padding-bottom: 20px; 
              margin-bottom: 30px; 
            }
            .logo { 
              color: #4F46E5; 
              font-size: 24px; 
              font-weight: bold; 
              margin-bottom: 10px; 
            }
            .item-info { 
              background: #f8fafc; 
              padding: 20px; 
              border-radius: 8px; 
              margin-bottom: 30px; 
            }
            .section { 
              margin-bottom: 30px; 
            }
            .section-title { 
              font-size: 18px; 
              font-weight: bold; 
              color: #4F46E5; 
              border-bottom: 1px solid #e5e7eb; 
              padding-bottom: 10px; 
              margin-bottom: 15px; 
            }
            .detail-row { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 8px; 
              padding: 8px 0; 
              border-bottom: 1px solid #f1f3f4; 
            }
            .detail-label { 
              font-weight: 600; 
              width: 150px; 
            }
            .detail-value { 
              flex: 1; 
              text-align: right; 
            }
            .instructions { 
              background: #fff7ed; 
              border: 1px solid #fed7aa; 
              padding: 20px; 
              border-radius: 8px; 
            }
            .checklist { 
              list-style: none; 
              padding: 0; 
            }
            .checklist li { 
              margin-bottom: 8px; 
              position: relative; 
              padding-left: 25px; 
            }
            .checklist li:before { 
              content: '☐'; 
              position: absolute; 
              left: 0; 
              font-size: 16px; 
            }
            .footer { 
              margin-top: 40px; 
              text-align: center; 
              font-size: 12px; 
              color: #6b7280; 
              border-top: 1px solid #e5e7eb; 
              padding-top: 20px; 
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">CLAIMR</div>
            <h1>Warranty Claim Packet</h1>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
          </div>

          <div class="item-info">
            <h2>${item.title}</h2>
            <p><strong>Merchant:</strong> ${item.merchant}</p>
            <p><strong>Purchase Date:</strong> ${item.purchase_date.toLocaleDateString()}</p>
            <p><strong>Price:</strong> $${item.price.toLocaleString()}</p>
          </div>

          <div class="section">
            <h3 class="section-title">Product Details</h3>
            <div class="detail-row">
              <span class="detail-label">Category:</span>
              <span class="detail-value">${item.category}</span>
            </div>
            ${item.model ? `
            <div class="detail-row">
              <span class="detail-label">Model Number:</span>
              <span class="detail-value">${item.model}</span>
            </div>
            ` : ''}
            ${item.serial ? `
            <div class="detail-row">
              <span class="detail-label">Serial Number:</span>
              <span class="detail-value">${item.serial}</span>
            </div>
            ` : ''}
            <div class="detail-row">
              <span class="detail-label">Purchase Date:</span>
              <span class="detail-value">${item.purchase_date.toLocaleDateString()}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Purchase Price:</span>
              <span class="detail-value">$${item.price.toLocaleString()}</span>
            </div>
          </div>

          <div class="section">
            <h3 class="section-title">Warranty Information</h3>
            ${item.warranty_terms.map((warranty, index) => `
              <div class="detail-row">
                <span class="detail-label">${warranty.type.replace('_', ' ').toUpperCase()} Warranty:</span>
                <span class="detail-value">${warranty.start_date.toLocaleDateString()} - ${warranty.end_date.toLocaleDateString()}</span>
              </div>
            `).join('')}
          </div>

          <div class="section">
            <h3 class="section-title">Issue Summary</h3>
            <p><strong>Date Issue Occurred:</strong> _________________</p>
            <p><strong>Description of Issue:</strong></p>
            <div style="border: 1px solid #ccc; min-height: 100px; margin: 10px 0; padding: 10px;">
              (Please describe the issue in detail)
            </div>
            <p><strong>Steps Taken to Resolve:</strong></p>
            <div style="border: 1px solid #ccc; min-height: 60px; margin: 10px 0; padding: 10px;">
              (List any troubleshooting steps you've tried)
            </div>
          </div>

          <div class="section">
            <h3 class="section-title">Submission Checklist</h3>
            <ul class="checklist">
              <li>This completed claim form</li>
              <li>Original purchase receipt</li>
              <li>Photos of the defective product</li>
              <li>Serial number verification (if applicable)</li>
              <li>Proof of warranty registration (if required)</li>
              <li>Description of the issue and troubleshooting attempts</li>
            </ul>
          </div>

          <div class="instructions">
            <h3 class="section-title">Submission Instructions</h3>
            <p><strong>For ${item.merchant} products:</strong></p>
            <ol>
              <li>Complete all sections of this form</li>
              <li>Gather all required documents listed in the checklist</li>
              <li>Contact customer service or visit the warranty portal</li>
              <li>Submit your claim within the warranty period</li>
            </ol>
            
            <p><strong>Contact Information:</strong></p>
            <p>Check ${item.merchant}'s website for specific warranty claim procedures and contact details.</p>
          </div>

          <div class="footer">
            <p>This document was generated by Claimr - Your Warranty Management Assistant</p>
            <p>Keep this packet with your warranty documents for future reference</p>
          </div>
        </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
      });

      setIsGenerating(false);
      return uri;
    } catch (error) {
      setIsGenerating(false);
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
      return null;
    }
  };

  const handleGenerateAndShare = async () => {
    const pdfUri = await generatePDF();
    if (pdfUri) {
      try {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: `${item.title} - Warranty Claim Packet`,
          UTI: 'com.adobe.pdf',
        });
      } catch (error) {
        console.error('Sharing error:', error);
        Alert.alert('Error', 'Failed to share PDF. Please try again.');
      }
    }
  };

  const handleGenerateAndSave = async () => {
    const pdfUri = await generatePDF();
    if (pdfUri) {
      Alert.alert(
        'Claim Packet Generated',
        'Your warranty claim packet has been generated successfully!',
        [{ text: 'OK' }]
      );
    }
  };

  const handleShareText = async () => {
    const message = `Warranty Claim Information for ${item.title}

Merchant: ${item.merchant}
Purchase Date: ${item.purchase_date.toLocaleDateString()}
Price: $${item.price.toLocaleString()}
${item.model ? `Model: ${item.model}` : ''}
${item.serial ? `Serial: ${item.serial}` : ''}

Warranty Terms:
${item.warranty_terms.map(w => `${w.type.replace('_', ' ').toUpperCase()}: ${w.start_date.toLocaleDateString()} - ${w.end_date.toLocaleDateString()}`).join('\n')}

Generated by Claimr`;

    try {
      await Share.share({
        message,
        title: `${item.title} - Warranty Information`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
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
      padding: theme.spacing.lg,
    },
    header: {
      alignItems: 'center',
      paddingVertical: theme.spacing.xl,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      marginBottom: theme.spacing.lg,
    },
    icon: {
      marginBottom: theme.spacing.md,
    },
    title: {
      fontSize: 24,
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
    itemCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    itemTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    itemMerchant: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    itemDetails: {
      gap: theme.spacing.xs,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    detailLabel: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      color: theme.colors.text,
      fontWeight: '500',
    },
    featuresSection: {
      marginBottom: theme.spacing.lg,
    },
    sectionTitle: {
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
    actionsContainer: {
      gap: theme.spacing.md,
      paddingTop: theme.spacing.lg,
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
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name="document-text"
            size={64}
            color={theme.colors.primary}
            style={styles.icon}
          />
          <Text style={styles.title}>Warranty Claim Packet</Text>
          <Text style={styles.subtitle}>
            Generate a complete package with all necessary documents and information for warranty claims
          </Text>
        </View>

        {/* Item Information */}
        <View style={styles.itemCard}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemMerchant}>{item.merchant}</Text>
          
          <View style={styles.itemDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Purchase Date</Text>
              <Text style={styles.detailValue}>{item.purchase_date.toLocaleDateString()}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Price</Text>
              <Text style={styles.detailValue}>${item.price.toLocaleString()}</Text>
            </View>
            {item.model && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Model</Text>
                <Text style={styles.detailValue}>{item.model}</Text>
              </View>
            )}
            {item.serial && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Serial</Text>
                <Text style={styles.detailValue}>{item.serial}</Text>
              </View>
            )}
            {item.warranty_terms.length > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Warranty</Text>
                <Text style={styles.detailValue}>
                  Until {item.warranty_terms[0].end_date.toLocaleDateString()}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>What's Included</Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={theme.colors.success}
                style={styles.featureIcon}
              />
              <Text style={styles.featureText}>Complete product and purchase information</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={theme.colors.success}
                style={styles.featureIcon}
              />
              <Text style={styles.featureText}>Warranty terms and expiration dates</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={theme.colors.success}
                style={styles.featureIcon}
              />
              <Text style={styles.featureText}>Issue documentation template</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={theme.colors.success}
                style={styles.featureIcon}
              />
              <Text style={styles.featureText}>Submission checklist and instructions</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={theme.colors.success}
                style={styles.featureIcon}
              />
              <Text style={styles.featureText}>Professional PDF format</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <Button
          title="Generate & Share PDF"
          onPress={handleGenerateAndShare}
          loading={isGenerating}
          fullWidth
        />

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryAction]}
          onPress={handleShareText}
        >
          <Ionicons
            name="share"
            size={20}
            color={theme.colors.text}
            style={styles.actionIcon}
          />
          <Text style={[styles.actionText, styles.secondaryActionText]}>
            Share as Text
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
