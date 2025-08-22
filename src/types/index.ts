// Core data models for Claimr app

export interface User {
  id: string;
  email: string;
  locale: string;
  timezone: string;
  notification_prefs: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  plan: 'free' | 'pro';
  subscription_info?: {
    active: boolean;
    expires_at: Date;
    plan_id: string;
  };
}

export interface WarrantyTerm {
  type: 'manufacturer' | 'extended';
  start_date: Date;
  end_date: Date;
  source_doc_id?: string;
}

export interface ReturnWindow {
  start_date: Date;
  end_date: Date;
}

export interface FileAttachment {
  file_id: string;
  type: 'receipt' | 'warranty' | 'serial_photo' | 'other';
  url?: string;
  mime_type: string;
  size: number;
  checksum?: string;
}

export interface Reminder {
  type: 'return' | 'warranty_pre' | 'checkup';
  channel: 'push' | 'email' | 'sms';
  schedule: Date;
  enabled: boolean;
}

export interface Item {
  id: string;
  user_id: string;
  category: 'Appliances' | 'Electronics' | 'Accessories' | 'Tools' | 'Furniture' | 'Tickets' | 'Travel' | 'Gift Cards';
  merchant: string;
  title: string;
  purchase_date: Date;
  price: number;
  currency: string;
  model?: string;
  serial?: string;
  return_window?: ReturnWindow;
  warranty_terms: WarrantyTerm[];
  files: FileAttachment[];
  reminders: Reminder[];
  status: 'in_return' | 'under_warranty' | 'expired';
  meta: {
    confidence_scores: {
      merchant: number;
      purchase_date: number;
      price: number;
      warranty_terms: number;
    };
    extraction_version: string;
    tags: string[];
  };
  notes: string;
  created_at: Date;
  updated_at: Date;
}

export interface EmailIngest {
  id: string;
  user_id: string;
  source: string;
  parsed_headers: Record<string, string>;
  attachments: string[];
  parsed_fields: Partial<Item>;
  matched_warranty: boolean;
  processed_at: Date;
}

export interface ReminderLog {
  id: string;
  user_id: string;
  item_id: string;
  sent_at: Date;
  channel: 'push' | 'email' | 'sms';
  outcome: 'sent' | 'failed' | 'clicked';
}

export interface OCRResult {
  text: string;
  confidence: number;
  bounding_boxes?: any[];
  extracted_fields: {
    merchant?: string;
    purchase_date?: string;
    price?: string;
    warranty_terms?: string;
    model?: string;
    serial?: string;
  };
}

// Navigation types
export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
  AddItem: { 
    imageUri?: string;
    ocrResult?: OCRResult;
  };
  ItemDetail: { itemId: string };
  ClaimPacket: { itemId: string };
  Paywall: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Library: undefined;
  Reminders: undefined;
  Profile: undefined;
};

export type LibraryStackParamList = {
  LibraryMain: undefined;
  Category: { category: string };
  Merchant: { merchant: string };
};

// UI State types
export interface AppState {
  user: User | null;
  items: Item[];
  reminders: ReminderLog[];
  isLoading: boolean;
  error: string | null;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface CameraState {
  hasPermission: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface NotificationState {
  hasPermission: boolean;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Filter and sort types
export interface ItemFilter {
  status?: Item['status'][];
  category?: Item['category'][];
  merchant?: string[];
  price_range?: {
    min: number;
    max: number;
  };
  date_range?: {
    start: Date;
    end: Date;
  };
  warranty_expiry?: {
    start: Date;
    end: Date;
  };
}

export interface SortOption {
  field: 'purchase_date' | 'warranty_expiry' | 'price' | 'merchant' | 'title';
  direction: 'asc' | 'desc';
}

// Component prop types
export interface ItemCardProps {
  item: Item;
  onPress: () => void;
  showStatus?: boolean;
  compact?: boolean;
}

export interface ReminderCardProps {
  reminder: Reminder;
  item: Item;
  onPress: () => void;
  onDismiss?: () => void;
}

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  count?: number;
}

// Theme types
export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    error: string;
    warning: string;
    success: string;
    info: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    h1: {
      fontSize: number;
      fontWeight: string;
    };
    h2: {
      fontSize: number;
      fontWeight: string;
    };
    h3: {
      fontSize: number;
      fontWeight: string;
    };
    body: {
      fontSize: number;
      fontWeight: string;
    };
    caption: {
      fontSize: number;
      fontWeight: string;
    };
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}
