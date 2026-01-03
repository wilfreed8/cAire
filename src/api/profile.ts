
import apiClient from './client';
import { User, Profile, UserPreferences, UserStats } from '../types/api';

export const profileAPI = {
  // Get user profile
  get: async (): Promise<{
    user: User;
    profile: Profile;
    goals: any[];
    preferences: UserPreferences;
    stats: any;
  }> => {
    return await apiClient.get('/profile');
  },

  // Update profile
  update: async (
    data: Partial<Profile>
  ): Promise<{ message: string; user: User }> => {
    return await apiClient.put('/profile', data);
  },

  // Upload avatar
  uploadAvatar: async (
    file: { uri: string; type?: string; name?: string }
  ): Promise<{ message: string; avatar_url: string }> => {
    const formData = new FormData();
    formData.append('avatar', {
      uri: file.uri,
      type: file.type || 'image/jpeg',
      name: file.name || 'avatar.jpg',
    } as any);

    return await apiClient.upload('/profile/avatar', formData);
  },

  // Delete avatar
  deleteAvatar: async (): Promise<{ message: string }> => {
    return await apiClient.delete('/profile/avatar');
  },

  // Update preferences
  updatePreferences: async (
    data: Partial<UserPreferences>
  ): Promise<{ message: string; preferences: UserPreferences }> => {
    return await apiClient.put('/profile/preferences', data);
  },

  // Get stats
  getStats: async (): Promise<UserStats> => {
    return await apiClient.get('/profile/stats');
  },

  // Change password
  changePassword: async (
    currentPassword: string,
    newPassword: string,
    newPasswordConfirmation: string
  ): Promise<{ message: string }> => {
    return await apiClient.post('/profile/password', {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: newPasswordConfirmation,
    });
  },

  // Delete account
  deleteAccount: async (
    password: string
  ): Promise<{ message: string }> => {
    return await apiClient.post('/profile/delete', {
      password,
      confirmation: 'DELETE',
    });
  },
};
