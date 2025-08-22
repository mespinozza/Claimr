import { OCRResult } from '../types';

// Mock OCR service that simulates Google Cloud Vision / AWS Textract
export class OCRService {
  // Simulate OCR processing with mock results
  static async processImage(imageUri: string): Promise<OCRResult> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock OCR results based on common receipt patterns
    const mockResults: OCRResult[] = [
      {
        text: `BEST BUY
Store #1234
123 Main St, Anytown ST 12345
Date: 01/15/2024 Time: 10:30 AM
Receipt #: 1234567890

Samsung 65" QLED TV
Model: QN65Q80TAFXZA
SKU: 6405539
QTY: 1
Price: $1,299.99

Subtotal: $1,299.99
Tax: $104.00
Total: $1,403.99

Warranty: 1 Year Manufacturer
Extended Warranty Available

Thank you for shopping at Best Buy!`,
        confidence: 0.92,
        extracted_fields: {
          merchant: 'Best Buy',
          purchase_date: '01/15/2024',
          price: '$1,299.99',
          warranty_terms: '1 Year Manufacturer',
          model: 'QN65Q80TAFXZA',
        }
      },
      {
        text: `HOME DEPOT
Store #5678
456 Oak Ave, Somewhere ST 54321
Date: 03/10/2024 Time: 2:20 PM
Receipt #: HD987654321

KitchenAid Stand Mixer
Model: KSM150PSER
UPC: 883049234567
QTY: 1
Price: $399.99

Subtotal: $399.99
Tax: $32.00
Total: $431.99

1 Year Limited Warranty Included

Visit homedepot.com for returns`,
        confidence: 0.88,
        extracted_fields: {
          merchant: 'Home Depot',
          purchase_date: '03/10/2024',
          price: '$399.99',
          warranty_terms: '1 Year Limited Warranty',
          model: 'KSM150PSER',
        }
      },
      {
        text: `Apple Store
Store #9999
789 Tech Blvd, Silicon Valley CA 94000
Date: 11/01/2024 Time: 4:45 PM
Receipt #: APL2024110100123

iPhone 15 Pro 128GB
Model: A3108
Serial: F2LXVX9VP
QTY: 1
Price: $999.99

AppleCare+ Available
14-day return policy
1-year limited warranty

Subtotal: $999.99
Tax: $87.50
Total: $1,087.49

Thank you for choosing Apple!`,
        confidence: 0.96,
        extracted_fields: {
          merchant: 'Apple Store',
          purchase_date: '11/01/2024',
          price: '$999.99',
          warranty_terms: '1-year limited warranty',
          model: 'A3108',
          serial: 'F2LXVX9VP',
        }
      },
      {
        text: `LOWES
Store #2468
321 Builder St, Hometown ST 67890
Date: 12/01/2023 Time: 12:00 PM
Receipt #: LWS20231201456

DeWalt 20V Max Cordless Drill
Model: DCD771C2
UPC: 885911234567
QTY: 1
Price: $159.99

3-Year Limited Warranty
90-day return policy

Subtotal: $159.99
Tax: $12.80
Total: $172.79

Thank you for shopping Lowes!`,
        confidence: 0.85,
        extracted_fields: {
          merchant: 'Lowes',
          purchase_date: '12/01/2023',
          price: '$159.99',
          warranty_terms: '3-Year Limited Warranty',
          model: 'DCD771C2',
        }
      }
    ];
    
    // Return a random mock result
    const randomIndex = Math.floor(Math.random() * mockResults.length);
    return mockResults[randomIndex];
  }

  // Process document/PDF (for future implementation)
  static async processDocument(documentUri: string): Promise<OCRResult> {
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    return {
      text: "Warranty document processed successfully",
      confidence: 0.89,
      extracted_fields: {
        warranty_terms: "2 Year Extended Warranty",
      }
    };
  }

  // Extract specific fields with confidence scoring
  static extractFields(ocrText: string): OCRResult['extracted_fields'] {
    const fields: OCRResult['extracted_fields'] = {};
    
    // Extract merchant (store name)
    const merchantPatterns = [
      /^([A-Z\s&]+)$/m,
      /(BEST BUY|HOME DEPOT|APPLE|LOWES|WALMART|TARGET|AMAZON)/i
    ];
    
    for (const pattern of merchantPatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.merchant = match[1] || match[0];
        break;
      }
    }
    
    // Extract date
    const datePatterns = [
      /Date:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
      /(\d{1,2}\/\d{1,2}\/\d{4})/
    ];
    
    for (const pattern of datePatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.purchase_date = match[1];
        break;
      }
    }
    
    // Extract price/total
    const pricePatterns = [
      /Total:\s*\$?([\d,]+\.?\d*)/i,
      /Price:\s*\$?([\d,]+\.?\d*)/i,
      /\$(\d+,?\d*\.?\d{2})/
    ];
    
    for (const pattern of pricePatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.price = '$' + match[1];
        break;
      }
    }
    
    // Extract model
    const modelPatterns = [
      /Model:\s*([A-Z0-9]+)/i,
      /SKU:\s*([A-Z0-9]+)/i
    ];
    
    for (const pattern of modelPatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.model = match[1];
        break;
      }
    }
    
    // Extract serial
    const serialPatterns = [
      /Serial:\s*([A-Z0-9]+)/i,
      /S\/N:\s*([A-Z0-9]+)/i
    ];
    
    for (const pattern of serialPatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.serial = match[1];
        break;
      }
    }
    
    // Extract warranty terms
    const warrantyPatterns = [
      /(\d+[\s-]?year[s]?\s+(?:limited\s+)?warranty)/i,
      /(warranty:\s*[^\\n]+)/i,
      /(\d+[\s-]?month[s]?\s+warranty)/i
    ];
    
    for (const pattern of warrantyPatterns) {
      const match = ocrText.match(pattern);
      if (match) {
        fields.warranty_terms = match[1];
        break;
      }
    }
    
    return fields;
  }

  // Calculate confidence score based on extracted fields
  static calculateConfidence(extractedFields: OCRResult['extracted_fields']): number {
    let score = 0;
    let maxScore = 0;
    
    // Weight different fields
    const weights = {
      merchant: 0.3,
      purchase_date: 0.25,
      price: 0.25,
      warranty_terms: 0.1,
      model: 0.05,
      serial: 0.05,
    };
    
    Object.entries(weights).forEach(([field, weight]) => {
      maxScore += weight;
      if (extractedFields[field as keyof typeof extractedFields]) {
        score += weight;
      }
    });
    
    return Math.round((score / maxScore) * 100) / 100;
  }
}

// Firebase Cloud Functions placeholder
export class FirebaseOCRService {
  static async processImageWithFirebase(imageUri: string): Promise<OCRResult> {
    // This would call a Firebase Cloud Function that uses Google Cloud Vision
    console.log('Would call Firebase Cloud Function for OCR processing:', imageUri);
    
    // For now, use the mock service
    return OCRService.processImage(imageUri);
  }
}

// Supabase Edge Functions placeholder
export class SupabaseOCRService {
  static async processImageWithSupabase(imageUri: string): Promise<OCRResult> {
    // This would call a Supabase Edge Function that uses OCR service
    console.log('Would call Supabase Edge Function for OCR processing:', imageUri);
    
    // For now, use the mock service
    return OCRService.processImage(imageUri);
  }
}
