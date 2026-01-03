/**
 * Profile API
 * Gère les profils utilisateur et les statistiques
 */

import apiClient from './client';
import type { Profile, UserStats, User } from '../types/api';

export const profileAPI = {
  /**
   * Get current user profile
   */
  getProfile: async (): Promise<Profile> => {
    console.log('📊 Fetching user profile...');
    return await apiClient.get<Profile>('/profile');
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<Profile>): Promise<{ profile: Profile; message: string }> => {
    console.log('✏️ Updating user profile...');
    return await apiClient.put('/profile', data);
  },

  /**
   * Get user statistics
   */
  getStats: async (): Promise<UserStats> => {
    console.log('📈 Fetching user stats...');
    return await apiClient.get<UserStats>('/profile/stats');
  },

  /**
   * Update profile avatar
   */
  updateAvatar: async (imageFile: any): Promise<{ user: User; message: string }> => {
    console.log('🖼️ Uploading avatar...');
    
    const formData = new FormData();
    formData.append('avatar', imageFile);

    return await apiClient.post('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Delete profile avatar
   */
  deleteAvatar: async (): Promise<{ message: string }> => {
    console.log('🗑️ Deleting avatar...');
    return await apiClient.delete('/profile/avatar');
  },

  /**
   * Get profile completion percentage
   */
  getCompletion: async (): Promise<{
    percentage: number;
    missing_fields: string[];
  }> => {
    console.log('📊 Checking profile completion...');
    return await apiClient.get('/profile/completion');
  },
};
