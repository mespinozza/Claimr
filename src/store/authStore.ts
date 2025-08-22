import { create } from 'zustand';
import { AuthState, User } from '../types';

interface AuthStore extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: Partial<User>) => void;
  clearError: () => void;
}

// Mock Firebase Auth service placeholder
const mockAuthService = {
  login: async (email: string, password: string): Promise<User> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (email === 'test@claimr.app' && password === 'password123') {
      return {
        id: 'user_123',
        email,
        locale: 'en-US',
        timezone: 'America/New_York',
        notification_prefs: {
          push: true,
          email: true,
          sms: false,
        },
        plan: 'free',
      };
    }
    throw new Error('Invalid credentials');
  },

  register: async (email: string, password: string): Promise<User> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      id: 'user_' + Date.now(),
      email,
      locale: 'en-US',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      notification_prefs: {
        push: true,
        email: true,
        sms: false,
      },
      plan: 'free',
    };
  },

  logout: async (): Promise<void> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
  },
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  user: null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const user = await mockAuthService.login(email, password);
      set({ 
        isAuthenticated: true, 
        user, 
        isLoading: false,
        error: null 
      });
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Login failed' 
      });
    }
  },

  register: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const user = await mockAuthService.register(email, password);
      set({ 
        isAuthenticated: true, 
        user, 
        isLoading: false,
        error: null 
      });
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Registration failed' 
      });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await mockAuthService.logout();
      set({ 
        isAuthenticated: false, 
        user: null, 
        isLoading: false,
        error: null 
      });
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Logout failed' 
      });
    }
  },

  updateUser: (userData: Partial<User>) => {
    const { user } = get();
    if (user) {
      set({ user: { ...user, ...userData } });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
