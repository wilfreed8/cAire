import apiClient from './client';
import {
  CheckIn,
  CheckInFormData,
  PaginatedResponse,
  ApiResponse,
} from '../types/api';

export const checkInAPI = {
  // Get all check-ins
  getAll: async (
    page = 1,
    perPage = 30
  ): Promise<PaginatedResponse<CheckIn>> => {
    return await apiClient.get<PaginatedResponse<CheckIn>>(
      `/check-ins?page=${page}&per_page=${perPage}`
    );
  },

  // Get today's check-in
  getToday: async (): Promise<{
    check_in: CheckIn | null;
    has_checked_in: boolean;
  }> => {
    return await apiClient.get('/check-ins/today');
  },

  // Create or update check-in
  create: async (
    data: CheckInFormData
  ): Promise<{
    message: string;
    check_in: CheckIn;
    pulse_score: any;
  }> => {
    return await apiClient.post('/check-ins', data);
  },

  // Get check-ins for period
  getByPeriod: async (
    startDate: string,
    endDate: string
  ): Promise<{
    check_ins: CheckIn[];
    count: number;
    stats: any;
  }> => {
    return await apiClient.get(
      `/check-ins/period?start_date=${startDate}&end_date=${endDate}`
    );
  },

  // Get this week's check-ins
  getThisWeek: async (): Promise<{
    check_ins: CheckIn[];
    count: number;
  }> => {
    return await apiClient.get('/check-ins/week');
  },

  // Get this month's check-ins
  getThisMonth: async (): Promise<{
    check_ins: CheckIn[];
    count: number;
  }> => {
    return await apiClient.get('/check-ins/month');
  },

  // Get specific check-in
  getById: async (id: number): Promise<CheckIn> => {
    return await apiClient.get(`/check-ins/${id}`);
  },

  // Delete check-in
  delete: async (id: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/check-ins/${id}`);
  },
};