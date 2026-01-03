import apiClient from './client';
import { Goal } from '../types/api';

export const goalsAPI = {
  // Get all available goals
  getAll: async (): Promise<Goal[]> => {
    return await apiClient.get('/goals');
  },

  // Get user's goals
  getUserGoals: async (): Promise<Goal[]> => {
    return await apiClient.get('/goals/user');
  },

  // Attach goal to user
  attach: async (
    goalId: number
  ): Promise<{ message: string; goal: Goal }> => {
    return await apiClient.post(`/goals/${goalId}/attach`);
  },

  // Detach goal from user
  detach: async (goalId: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/goals/${goalId}/detach`);
  },

  // Update goal progress
  updateProgress: async (
    goalId: number,
    progress: number
  ): Promise<{ message: string; progress: number }> => {
    return await apiClient.patch(`/goals/${goalId}/progress`, { progress });
  },

  // Update goal status
  updateStatus: async (
    goalId: number,
    status: 'active' | 'completed' | 'paused'
  ): Promise<{ message: string }> => {
    return await apiClient.patch(`/goals/${goalId}/status`, { status });
  },
};