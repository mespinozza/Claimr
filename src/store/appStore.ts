import { create } from 'zustand';
import { Item, AppState, ItemFilter, SortOption } from '../types';

interface AppStore extends AppState {
  // Items
  addItem: (item: Omit<Item, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  getItem: (id: string) => Item | undefined;
  filterItems: (filter: ItemFilter) => Item[];
  sortItems: (items: Item[], sort: SortOption) => Item[];
  
  // App state
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Initialize with mock data
  initializeMockData: () => void;
}

// Mock data generator
const generateMockItems = (): Item[] => {
  const mockItems: Item[] = [
    {
      id: 'item_1',
      user_id: 'user_123',
      category: 'Electronics',
      merchant: 'Best Buy',
      title: 'Samsung 65" QLED TV',
      purchase_date: new Date('2024-01-15'),
      price: 1299.99,
      currency: 'USD',
      model: 'QN65Q80TAFXZA',
      serial: 'SN123456789',
      return_window: {
        start_date: new Date('2024-01-15'),
        end_date: new Date('2024-02-14'),
      },
      warranty_terms: [{
        type: 'manufacturer',
        start_date: new Date('2024-01-15'),
        end_date: new Date('2025-01-15'),
      }],
      files: [{
        file_id: 'file_1',
        type: 'receipt',
        mime_type: 'image/jpeg',
        size: 2048576,
      }],
      reminders: [{
        type: 'warranty_pre',
        channel: 'push',
        schedule: new Date('2024-12-15'),
        enabled: true,
      }],
      status: 'under_warranty',
      meta: {
        confidence_scores: {
          merchant: 0.95,
          purchase_date: 0.98,
          price: 0.99,
          warranty_terms: 0.85,
        },
        extraction_version: '1.0.0',
        tags: ['high-value', 'electronics'],
      },
      notes: '',
      created_at: new Date('2024-01-15T10:30:00Z'),
      updated_at: new Date('2024-01-15T10:30:00Z'),
    },
    {
      id: 'item_2',
      user_id: 'user_123',
      category: 'Appliances',
      merchant: 'Home Depot',
      title: 'KitchenAid Stand Mixer',
      purchase_date: new Date('2024-03-10'),
      price: 399.99,
      currency: 'USD',
      model: 'KSM150PSER',
      serial: 'KA987654321',
      return_window: {
        start_date: new Date('2024-03-10'),
        end_date: new Date('2024-04-09'),
      },
      warranty_terms: [{
        type: 'manufacturer',
        start_date: new Date('2024-03-10'),
        end_date: new Date('2025-03-10'),
      }],
      files: [{
        file_id: 'file_2',
        type: 'receipt',
        mime_type: 'application/pdf',
        size: 1024768,
      }],
      reminders: [{
        type: 'warranty_pre',
        channel: 'push',
        schedule: new Date('2025-02-10'),
        enabled: true,
      }],
      status: 'under_warranty',
      meta: {
        confidence_scores: {
          merchant: 0.92,
          purchase_date: 0.96,
          price: 0.98,
          warranty_terms: 0.88,
        },
        extraction_version: '1.0.0',
        tags: ['appliances', 'kitchen'],
      },
      notes: 'Wedding gift registry item',
      created_at: new Date('2024-03-10T14:20:00Z'),
      updated_at: new Date('2024-03-10T14:20:00Z'),
    },
    {
      id: 'item_3',
      user_id: 'user_123',
      category: 'Electronics',
      merchant: 'Apple Store',
      title: 'iPhone 15 Pro',
      purchase_date: new Date('2024-11-01'),
      price: 999.99,
      currency: 'USD',
      model: 'A3108',
      serial: 'F2LXVX9VP',
      return_window: {
        start_date: new Date('2024-11-01'),
        end_date: new Date('2024-11-15'),
      },
      warranty_terms: [{
        type: 'manufacturer',
        start_date: new Date('2024-11-01'),
        end_date: new Date('2025-11-01'),
      }],
      files: [{
        file_id: 'file_3',
        type: 'receipt',
        mime_type: 'image/jpeg',
        size: 1536789,
      }],
      reminders: [{
        type: 'return',
        channel: 'push',
        schedule: new Date('2024-11-13'),
        enabled: true,
      }],
      status: 'in_return',
      meta: {
        confidence_scores: {
          merchant: 0.99,
          purchase_date: 0.99,
          price: 0.99,
          warranty_terms: 0.95,
        },
        extraction_version: '1.0.0',
        tags: ['electronics', 'mobile', 'high-value'],
      },
      notes: '',
      created_at: new Date('2024-11-01T16:45:00Z'),
      updated_at: new Date('2024-11-01T16:45:00Z'),
    },
    {
      id: 'item_4',
      user_id: 'user_123',
      category: 'Tools',
      merchant: 'Lowes',
      title: 'DeWalt Cordless Drill Set',
      purchase_date: new Date('2023-12-01'),
      price: 159.99,
      currency: 'USD',
      model: 'DCD771C2',
      return_window: {
        start_date: new Date('2023-12-01'),
        end_date: new Date('2023-12-31'),
      },
      warranty_terms: [{
        type: 'manufacturer',
        start_date: new Date('2023-12-01'),
        end_date: new Date('2026-12-01'),
      }],
      files: [{
        file_id: 'file_4',
        type: 'receipt',
        mime_type: 'image/jpeg',
        size: 987456,
      }],
      reminders: [{
        type: 'warranty_pre',
        channel: 'push',
        schedule: new Date('2026-09-01'),
        enabled: true,
      }],
      status: 'under_warranty',
      meta: {
        confidence_scores: {
          merchant: 0.94,
          purchase_date: 0.97,
          price: 0.98,
          warranty_terms: 0.91,
        },
        extraction_version: '1.0.0',
        tags: ['tools', 'power-tools'],
      },
      notes: 'Great for home projects',
      created_at: new Date('2023-12-01T12:00:00Z'),
      updated_at: new Date('2023-12-01T12:00:00Z'),
    },
  ];

  return mockItems;
};

export const useAppStore = create<AppStore>((set, get) => ({
  user: null,
  items: [],
  reminders: [],
  isLoading: false,
  error: null,

  addItem: async (itemData) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newItem: Item = {
        ...itemData,
        id: 'item_' + Date.now(),
        created_at: new Date(),
        updated_at: new Date(),
      };
      
      set(state => ({
        items: [...state.items, newItem],
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to add item',
        isLoading: false,
      });
    }
  },

  updateItem: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      set(state => ({
        items: state.items.map(item =>
          item.id === id
            ? { ...item, ...updates, updated_at: new Date() }
            : item
        ),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update item',
        isLoading: false,
      });
    }
  },

  deleteItem: async (id) => {
    set({ isLoading: true, error: null });
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      set(state => ({
        items: state.items.filter(item => item.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete item',
        isLoading: false,
      });
    }
  },

  getItem: (id) => {
    const { items } = get();
    return items.find(item => item.id === id);
  },

  filterItems: (filter) => {
    const { items } = get();
    return items.filter(item => {
      if (filter.status && !filter.status.includes(item.status)) return false;
      if (filter.category && !filter.category.includes(item.category)) return false;
      if (filter.merchant && !filter.merchant.includes(item.merchant)) return false;
      if (filter.price_range) {
        if (item.price < filter.price_range.min || item.price > filter.price_range.max) return false;
      }
      if (filter.date_range) {
        if (item.purchase_date < filter.date_range.start || item.purchase_date > filter.date_range.end) return false;
      }
      return true;
    });
  },

  sortItems: (items, sort) => {
    return [...items].sort((a, b) => {
      let aValue: any = a[sort.field];
      let bValue: any = b[sort.field];
      
      if (sort.field.includes('date')) {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }
      
      if (sort.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  initializeMockData: () => {
    const mockItems = generateMockItems();
    set({ items: mockItems });
  },
}));
