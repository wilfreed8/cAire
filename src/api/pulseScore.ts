import apiClient from './client';
import {
  PulseScore,
  PaginatedResponse,
  ScoreBreakdown,
  ScoreTrends,
} from '../types/api';

export const pulseScoreAPI = {
  // Get all pulse scores
  getAll: async (
    page = 1,
    perPage = 30
  ): Promise<PaginatedResponse<PulseScore>> => {
    return await apiClient.get<PaginatedResponse<PulseScore>>(
      `/pulse-scores?page=${page}&per_page=${perPage}`
    );
  },

  // Get today's pulse score
  getToday: async (): Promise<{
    score: PulseScore | null;
    has_score: boolean;
  }> => {
    return await apiClient.get('/pulse-scores/today');
  },

  // Get pulse scores for period
  getByPeriod: async (
    startDate: string,
    endDate: string
  ): Promise<{
    scores: PulseScore[];
    average: number;
    highest: number;
    lowest: number;
  }> => {
    return await apiClient.get(
      `/pulse-scores/period?start_date=${startDate}&end_date=${endDate}`
    );
  },

  // Get this week's scores
  getThisWeek: async (): Promise<{
    scores: PulseScore[];
    average: number;
    count: number;
  }> => {
    return await apiClient.get('/pulse-scores/week');
  },

  // Get this month's scores
  getThisMonth: async (): Promise<{
    scores: PulseScore[];
    average: number;
    count: number;
  }> => {
    return await apiClient.get('/pulse-scores/month');
  },

  // Get score breakdown
  getBreakdown: async (date?: string): Promise<ScoreBreakdown> => {
    const url = date
      ? `/pulse-scores/breakdown?date=${date}`
      : '/pulse-scores/breakdown';
    return await apiClient.get(url);
  },

  // Get trends
  getTrends: async (days = 30): Promise<ScoreTrends> => {
    return await apiClient.get(`/pulse-scores/trends?days=${days}`);
  },
};