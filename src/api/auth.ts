import apiClient from './client';
import * as SecureStore from 'expo-secure-store';
import {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  GoogleAuthData,
  User,
} from '../types/api';

export const authAPI = {
  // Login
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    console.log('🔐 Attempting login...');
    
    const response = await apiClient.post<AuthResponse>(
      '/auth/login',
      credentials,
      false // No auth required for login
    );

    console.log('✅ Login response received:', {
      hasToken: !!response.token,
      userName: response.user?.name,
    });

    if (response.token) {
      await SecureStore.setItemAsync('authToken', response.token);
      console.log('✅ Token saved to SecureStore');
      
      // Vérifier que le token a bien été sauvegardé
      const savedToken = await SecureStore.getItemAsync('authToken');
      console.log('✅ Token verification:', savedToken ? 'SUCCESS' : 'FAILED');
    } else {
      console.error('❌ No token in response!');
    }

    return response;
  },

  // Register
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    console.log('📝 Attempting registration...');
    
    const response = await apiClient.post<AuthResponse>(
      '/auth/register',
      credentials,
      false
    );

    console.log('✅ Registration response received');

    if (response.token) {
      await SecureStore.setItemAsync('authToken', response.token);
      console.log('✅ Token saved to SecureStore');
    }

    return response;
  },

  // Google OAuth
  googleAuth: async (googleData: GoogleAuthData): Promise<AuthResponse> => {
    console.log('🔐 Attempting Google OAuth...');
    
    const response = await apiClient.post<AuthResponse>(
      '/auth/google',
      googleData,
      false
    );

    console.log('✅ Google OAuth response received');

    if (response.token) {
      await SecureStore.setItemAsync('authToken', response.token);
      console.log('✅ Token saved to SecureStore');
    }

    return response;
  },

  // Get current user
  me: async (): Promise<{ user: User; has_completed_onboarding: boolean }> => {
    console.log('👤 Fetching current user...');
    return await apiClient.get('/auth/me'); // requiresAuth = true par défaut
  },

  // Logout
  logout: async (): Promise<void> => {
    console.log('👋 Logging out...');
    try {
      await apiClient.post('/auth/logout');
    } finally {
      await SecureStore.deleteItemAsync('authToken');
      console.log('✅ Token removed from SecureStore');
    }
  },

  // Refresh token
  refresh: async (): Promise<{ token: string }> => {
    console.log('🔄 Refreshing token...');
    const response = await apiClient.post<{ token: string }>('/auth/refresh');

    if (response.token) {
      await SecureStore.setItemAsync('authToken', response.token);
      console.log('✅ New token saved to SecureStore');
    }

    return response;
  },
};
