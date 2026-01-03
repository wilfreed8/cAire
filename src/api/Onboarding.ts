import apiClient from './client';
import {
  OnboardingData,
  OnboardingSubmitData,
  OnboardingResponse,
  GoalsResponse,
  Goal,
} from '../types/api';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * ONBOARDING API
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Handles all onboarding-related API requests
 * ⚠️ IMPORTANT: All routes require authentication
 */

export const onboardingAPI = {
  /**
   * Get available goals for onboarding
   * ✅ Requires authentication
   */
  getGoals: async (): Promise<GoalsResponse> => {
    console.log('📥 Fetching onboarding goals...');
    return await apiClient.get<GoalsResponse>('/onboarding/goals'); // ⬅️ SUPPRIMÉ le false
  },

  /**
   * Get user's onboarding data
   * ✅ Requires authentication
   */
  getOnboardingData: async (): Promise<OnboardingData> => {
    console.log('📥 Fetching onboarding data...');
    return await apiClient.get<OnboardingData>('/onboarding');
  },

  /**
   * Submit onboarding data (create or update)
   * ✅ Requires authentication
   */
  submitOnboarding: async (
    data: OnboardingSubmitData
  ): Promise<OnboardingResponse> => {
    console.log('📤 Submitting onboarding data...');
    return await apiClient.post<OnboardingResponse>('/onboarding', data);
  },

  /**
   * Update existing onboarding data
   * ✅ Requires authentication
   */
  updateOnboarding: async (
    data: Partial<OnboardingSubmitData>
  ): Promise<OnboardingResponse> => {
    console.log('📤 Updating onboarding data...');
    return await apiClient.put<OnboardingResponse>('/onboarding', data);
  },
};