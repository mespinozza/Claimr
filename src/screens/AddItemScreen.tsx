import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import Button from '../components/Button';
import { useTheme } from '../utils/theme';
import { useAppStore } from '../store/appStore';
import { OCRService } from '../services/ocrService';
import { RootStackParamList, Item, OCRResult } from '../types';

type AddItemNavigationProp = StackNavigationProp<RootStackParamList, 'AddItem'>;
type AddItemRouteProp = RouteProp<RootStackParamList, 'AddItem'>;

export default function AddItemScreen() {
  const theme = useTheme();
  const navigation = useNavigation<AddItemNavigationProp>();
  const route = useRoute<AddItemRouteProp>();
  const { addItem, isLoading } = useAppStore();

  const [imageUri, setImageUri] = useState<string | null>(route.params?.imageUri || null);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(route.params?.ocrResult || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form fields
  const [title, setTitle] = useState('');
  const [merchant, setMerchant] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Item['category']>('Electronics');
  const [model, setModel] = useState('');
  const [serial, setSerial] = useState('');
  const [warrantyTerm, setWarrantyTerm] = useState('');
  const [returnWindow, setReturnWindow] = useState('30');

  useEffect(() => {
    if (ocrResult) {
      populateFormFromOCR(ocrResult);
      setShowForm(true);
    }
  }, [ocrResult]);

  const populateFormFromOCR = (result: OCRResult) => {
    if (result.extracted_fields.merchant) {
      setMerchant(result.extracted_fields.merchant);
    }
    if (result.extracted_fields.purchase_date) {
      setPurchaseDate(result.extracted_fields.purchase_date);
    }
    if (result.extracted_fields.price) {
      setPrice(result.extracted_fields.price.replace('$', ''));
    }
    if (result.extracted_fields.model) {
      setModel(result.extracted_fields.model);
    }
    if (result.extracted_fields.serial) {
      setSerial(result.extracted_fields.serial);
    }
    if (result.extracted_fields.warranty_terms) {
      setWarrantyTerm(result.extracted_fields.warranty_terms);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Camera access is needed to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        await processImage(uri);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Photo library access is needed to select images.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        await processImage(uri);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        await processImage(uri);
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to select document. Please try again.');
    }
  };

  const processImage = async (uri: string) => {
    setIsProcessing(true);
    try {
      const result = await OCRService.processImage(uri);
      setOcrResult(result);
      populateFormFromOCR(result);
      setShowForm(true);
    } catch (error) {
      console.error('OCR processing error:', error);
      Alert.alert('Processing Error', 'Failed to process the image. You can still enter details manually.');
      setShowForm(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualEntry = () => {
    setShowForm(true);
  };

  const handleSaveItem = async () => {
    if (!title.trim() || !merchant.trim()) {
      Alert.alert('Required Fields', 'Please enter at least a title and merchant.');
      return;
    }

    const parsedPrice = parseFloat(price) || 0;
    const parsedDate = purchaseDate ? new Date(purchaseDate) : new Date();
    
    // Parse warranty term (extract number)
    const warrantyMatch = warrantyTerm.match(/(\d+)/);
    const warrantyMonths = warrantyMatch ? parseInt(warrantyMatch[1]) * 12 : 12; // Default to 1 year

    // Calculate return window
    const returnDays = parseInt(returnWindow) || 30;
    
    const newItem: Omit<Item, 'id' | 'created_at' | 'updated_at'> = {
      user_id: 'user_123', // This would come from auth store
      title: title.trim(),
      merchant: merchant.trim(),
      category,
      purchase_date: parsedDate,
      price: parsedPrice,
      currency: 'USD',
      model: model.trim(),
      serial: serial.trim(),
      return_window: {
        start_date: parsedDate,
        end_date: new Date(parsedDate.getTime() + returnDays * 24 * 60 * 60 * 1000),
      },
      warranty_terms: [{
        type: 'manufacturer',
        start_date: parsedDate,
        end_date: new Date(parsedDate.getTime() + warrantyMonths * 30 * 24 * 60 * 60 * 1000),
      }],
      files: imageUri ? [{
        file_id: 'file_' + Date.now(),
        type: 'receipt',
        mime_type: 'image/jpeg',
        size: 0,
      }] : [],
      reminders: [{
        type: 'warranty_pre',
        channel: 'push',
        schedule: new Date(parsedDate.getTime() + (warrantyMonths - 1) * 30 * 24 * 60 * 60 * 1000),
        enabled: true,
      }],
      status: returnDays > 0 ? 'in_return' : 'under_warranty',
      meta: {
        confidence_scores: {
          merchant: ocrResult?.confidence || 1.0,
          purchase_date: ocrResult?.confidence || 1.0,
          price: ocrResult?.confidence || 1.0,
          warranty_terms: ocrResult?.confidence || 1.0,
        },
        extraction_version: '1.0.0',
        tags: [],
      },
      notes: '',
    };

    try {
      await addItem(newItem);
      Alert.alert('Success', 'Item added successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save item. Please try again.');
    }
  };

  const categories: Item['category'][] = [
    'Electronics', 'Appliances', 'Tools', 'Furniture', 
    'Accessories', 'Tickets', 'Travel', 'Gift Cards'
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      flex: 1,
      padding: theme.spacing.lg,
    },
    captureSection: {
      alignItems: 'center',
      paddingVertical: theme.spacing.xl,
    },
    captureTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.lg,
      textAlign: 'center',
    },
    captureButtons: {
      width: '100%',
      gap: theme.spacing.md,
    },
    captureButton: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.lg,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    captureButtonIcon: {
      marginRight: theme.spacing.md,
    },
    captureButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.text,
      flex: 1,
    },
    captureButtonDescription: {
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    imagePreview: {
      width: '100%',
      height: 200,
      borderRadius: theme.borderRadius.lg,
      marginVertical: theme.spacing.lg,
    },
    processingContainer: {
      alignItems: 'center',
      paddingVertical: theme.spacing.xl,
    },
    processingText: {
      fontSize: 16,
      color: theme.colors.text,
      marginTop: theme.spacing.md,
    },
    formSection: {
      marginTop: theme.spacing.lg,
    },
    formTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: theme.colors.text,
      marginBottom: theme.spacing.lg,
    },
    inputGroup: {
      marginBottom: theme.spacing.md,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm + 2,
      fontSize: 16,
      color: theme.colors.text,
      backgroundColor: theme.colors.surface,
    },
    categoryContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.xs,
    },
    categoryChip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    categoryChipSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    categoryChipText: {
      fontSize: 14,
      color: theme.colors.text,
    },
    categoryChipTextSelected: {
      color: '#FFFFFF',
    },
    ocrBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.success + '20',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs / 2,
      borderRadius: theme.borderRadius.sm,
      marginTop: theme.spacing.xs,
    },
    ocrBadgeText: {
      fontSize: 12,
      color: theme.colors.success,
      marginLeft: theme.spacing.xs / 2,
    },
    saveButton: {
      marginTop: theme.spacing.xl,
      marginBottom: theme.spacing.lg,
    },
  });

  if (isProcessing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.processingText}>Processing image...</Text>
          <Text style={[styles.processingText, { fontSize: 14, color: theme.colors.textSecondary }]}>
            Extracting receipt details using OCR
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {!showForm ? (
          <View style={styles.captureSection}>
            <Text style={styles.captureTitle}>
              How would you like to add your warranty?
            </Text>
            
            <View style={styles.captureButtons}>
              <TouchableOpacity style={styles.captureButton} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={24} color={theme.colors.primary} style={styles.captureButtonIcon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.captureButtonText}>Take Photo</Text>
                  <Text style={styles.captureButtonDescription}>
                    Scan a receipt or warranty document
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.captureButton} onPress={handlePickImage}>
                <Ionicons name="images" size={24} color={theme.colors.secondary} style={styles.captureButtonIcon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.captureButtonText}>Choose from Gallery</Text>
                  <Text style={styles.captureButtonDescription}>
                    Select an existing photo
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.captureButton} onPress={handlePickDocument}>
                <Ionicons name="document-attach" size={24} color={theme.colors.info} style={styles.captureButtonIcon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.captureButtonText}>Upload Document</Text>
                  <Text style={styles.captureButtonDescription}>
                    PDF or image file
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.captureButton} onPress={handleManualEntry}>
                <Ionicons name="create" size={24} color={theme.colors.warning} style={styles.captureButtonIcon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.captureButtonText}>Manual Entry</Text>
                  <Text style={styles.captureButtonDescription}>
                    Enter details manually
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.formSection}>
            <Text style={styles.formTitle}>Item Details</Text>

            {imageUri && (
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter item name"
                placeholderTextColor={theme.colors.textSecondary}
              />
              {ocrResult && title && (
                <View style={styles.ocrBadge}>
                  <Ionicons name="checkmark-circle" size={12} color={theme.colors.success} />
                  <Text style={styles.ocrBadgeText}>Auto-filled from receipt</Text>
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Merchant/Store *</Text>
              <TextInput
                style={styles.input}
                value={merchant}
                onChangeText={setMerchant}
                placeholder="Where did you buy this?"
                placeholderTextColor={theme.colors.textSecondary}
              />
              {ocrResult && merchant && (
                <View style={styles.ocrBadge}>
                  <Ionicons name="checkmark-circle" size={12} color={theme.colors.success} />
                  <Text style={styles.ocrBadgeText}>Auto-filled from receipt</Text>
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Category</Text>
              <View style={styles.categoryContainer}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryChip,
                      category === cat && styles.categoryChipSelected,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        category === cat && styles.categoryChipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Purchase Date</Text>
              <TextInput
                style={styles.input}
                value={purchaseDate}
                onChangeText={setPurchaseDate}
                placeholder="MM/DD/YYYY"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Price</Text>
              <TextInput
                style={styles.input}
                value={price}
                onChangeText={setPrice}
                placeholder="0.00"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Model Number</Text>
              <TextInput
                style={styles.input}
                value={model}
                onChangeText={setModel}
                placeholder="Optional"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Serial Number</Text>
              <TextInput
                style={styles.input}
                value={serial}
                onChangeText={setSerial}
                placeholder="Optional"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Warranty Term</Text>
              <TextInput
                style={styles.input}
                value={warrantyTerm}
                onChangeText={setWarrantyTerm}
                placeholder="e.g., 1 year manufacturer warranty"
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Return Window (days)</Text>
              <TextInput
                style={styles.input}
                value={returnWindow}
                onChangeText={setReturnWindow}
                placeholder="30"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            <Button
              title="Save Item"
              onPress={handleSaveItem}
              loading={isLoading}
              fullWidth
              style={styles.saveButton}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
