import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { ApiError } from '../types/api';

// ─────────────────────────────────────────────────────────────────────
// CONFIGURATION
// ─────────────────────────────────────────────────────────────────────

const getApiUrl = (): string => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'https://epiphloedal-precomprehensive-georgina.ngrok-free.dev/api';
    } else if (Platform.OS === 'ios') {
      return 'https://epiphloedal-precomprehensive-georgina.ngrok-free.dev/api';
    }
    return 'https://epiphloedal-precomprehensive-georgina.ngrok-free.dev/api';
  }
  return Constants.expoConfig?.extra?.apiUrl || 'https://epiphloedal-precomprehensive-georgina.ngrok-free.dev/api';
};

const API_BASE_URL = getApiUrl();
const TIMEOUT = 100000; // 100 secondes

// ─────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────

interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  requiresAuth?: boolean;
}

// ─────────────────────────────────────────────────────────────────────
// HELPER: TIMEOUT
// ─────────────────────────────────────────────────────────────────────

const fetchWithTimeout = async (
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - Please check your connection');
    }
    throw error;
  }
};

// ─────────────────────────────────────────────────────────────────────
// HELPER: GET TOKEN
// ─────────────────────────────────────────────────────────────────────

const getAuthToken = async (): Promise<string | null> => {
  try {
    const token = await SecureStore.getItemAsync('authToken');
    console.log('🔑 Token retrieved:', token ? `${token.substring(0, 20)}...` : 'null');
    return token;
  } catch (error) {
    console.error('❌ Error getting auth token:', error);
    return null;
  }
};

// ─────────────────────────────────────────────────────────────────────
// HELPER: HANDLE RESPONSE
// ─────────────────────────────────────────────────────────────────────

const handleResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type');
  const isJson = contentType?.includes('application/json');

  let data: any = null;
  
  if (isJson) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const error: ApiError = {
      message: data?.message || `HTTP ${response.status}: ${response.statusText}`,
      status: response.status,
      errors: data?.errors || {},
    };

    // Handle 401 Unauthorized
    if (response.status === 401) {
      console.warn('⚠️ 401 Unauthorized - Clearing token');
      await SecureStore.deleteItemAsync('authToken');
      // TODO: Navigate to login screen
      // Example: NavigationService.navigate('Login');
    }

    console.error('❌ API Error:', error);
    throw error;
  }

  return data as T;
};

// ─────────────────────────────────────────────────────────────────────
// MAIN API CLIENT
// ─────────────────────────────────────────────────────────────────────

class APIClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<T> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = TIMEOUT,
      requiresAuth = true,
    } = config;

    const url = `${this.baseURL}${endpoint}`;

    // Build headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...headers,
    };

    // ⚠️ IMPORTANT: Add auth token if required
    if (requiresAuth) {
      const token = await getAuthToken();
      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
        console.log('✅ Token added to request:', `Bearer ${token.substring(0, 20)}...`);
      } else {
        console.warn('⚠️ No token found for authenticated request');
      }
    }

    // Build request options
    const options: RequestInit = {
      method,
      headers: requestHeaders,
    };

    // Add body for non-GET requests
    if (body && method !== 'GET') {
      if (body instanceof FormData) {
        options.body = body;
        delete requestHeaders['Content-Type']; // Let browser set it for FormData
      } else {
        options.body = JSON.stringify(body);
      }
    }

    console.log(`🚀 [${method}] ${url}`, {
      requiresAuth,
      hasToken: !!requestHeaders['Authorization'],
    });

    try {
      const response = await fetchWithTimeout(url, options, timeout);
      const result = await handleResponse<T>(response);
      console.log(`✅ [${method}] ${url} - Success`);
      return result;
    } catch (error: any) {
      console.error(`❌ [${method}] ${url} - Error:`, error.message);
      throw error;
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // PUBLIC METHODS
  // ─────────────────────────────────────────────────────────────────

  async get<T>(endpoint: string, requiresAuth = true): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', requiresAuth });
  }

  async post<T>(
    endpoint: string,
    body?: any,
    requiresAuth = true
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body,
      requiresAuth,
    });
  }

  async put<T>(
    endpoint: string,
    body?: any,
    requiresAuth = true
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body,
      requiresAuth,
    });
  }

  async patch<T>(
    endpoint: string,
    body?: any,
    requiresAuth = true
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body,
      requiresAuth,
    });
  }

  async delete<T>(endpoint: string, requiresAuth = true): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      requiresAuth,
    });
  }

  async upload<T>(
    endpoint: string,
    formData: FormData,
    requiresAuth = true
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData,
      requiresAuth,
    });
  }
}

// ─────────────────────────────────────────────────────────────────────
// EXPORT SINGLETON INSTANCE
// ─────────────────────────────────────────────────────────────────────

export const apiClient = new APIClient(API_BASE_URL);
export default apiClient;