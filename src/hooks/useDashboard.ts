/**
 * useDashboard Hook
 * Gère toutes les données du dashboard avec cache et refresh
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { authAPI } from '../api/auth';
import { profileAPI } from '../api/profile';
import { pulseScoreAPI } from '../api/pulseScore';
import { checkInAPI } from '../api/checkin';
import { goalsAPI } from '../api/goals';

import type {
  User,
  UserStats,
  PulseScore,
  CheckIn,
  Goal,
} from '../types/api';

// ==================== TYPES ====================

export interface DashboardData {
  user: User | null;
  userStats: UserStats | null;
  todayPulseScore: PulseScore | null;
  weeklyTrends: any[];
  todayCheckIn: CheckIn | null;
  userGoals: Goal[];
  healthMetrics: HealthMetric[];
}

export interface HealthMetric {
  id: string;
  title: string;
  value: string;
  unit: string;
  icon: string;
  color: string;
  gradient: string[];
  trend: string;
  trendUp: boolean;
  subtitle: string;
}

export interface UseDashboardReturn {
  // Data
  data: DashboardData;
  
  // States
  isLoading: boolean;
  isRefreshing: boolean;
  isAuthenticated: boolean;
  error: Error | null;
  
  // Actions
  refresh: () => Promise<void>;
  refetchUser: () => Promise<void>;
  refetchPulseScore: () => Promise<void>;
  refetchCheckIn: () => Promise<void>;
  refetchGoals: () => Promise<void>;
  
  // Computed
  pulseScoreStatus: string;
  streakDays: number;
  completedGoalsCount: number;
  activeGoalsCount: number;
}

// ==================== HOOK ====================

export function useDashboard(): UseDashboardReturn {
  // ==================== STATE ====================
  
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Data state
  const [data, setData] = useState<DashboardData>({
    user: null,
    userStats: null,
    todayPulseScore: null,
    weeklyTrends: [],
    todayCheckIn: null,
    userGoals: [],
    healthMetrics: [],
  });

  // Refs pour éviter les appels multiples
  const isInitializing = useRef(false);
  const lastFetchTime = useRef<number>(0);

  // ==================== COMPUTED VALUES ====================

  const pulseScoreStatus = useMemo(() => {
    const score = data.todayPulseScore?.total_score || 0;
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  }, [data.todayPulseScore]);

  const streakDays = useMemo(() => {
    return data.userStats?.current_streak || 0;
  }, [data.userStats]);

  const activeGoalsCount = useMemo(() => {
    return data.userGoals.filter((g) => g.pivot?.status === 'active').length;
  }, [data.userGoals]);

  const completedGoalsCount = useMemo(() => {
    return data.userGoals.filter(
      (g) => g.pivot?.status === 'active' && (g.pivot?.progress || 0) >= 100
    ).length;
  }, [data.userGoals]);

  // ==================== HELPER FUNCTIONS ====================

  const getMoodScore = (mood: string): string => {
    const moodScores: Record<string, string> = {
      great: '10',
      good: '8',
      okay: '6',
      low: '4',
      difficult: '2',
    };
    return moodScores[mood] || '5';
  };

  const calculateHealthMetrics = (checkIn: CheckIn): HealthMetric[] => {
    return [
      {
        id: '1',
        title: 'Sleep',
        value: checkIn.sleep_hours?.toString() || '0',
        unit: 'hrs',
        icon: 'moon',
        color: '#b8a4f5',
        gradient: ['rgba(184, 164, 245, 0.2)', 'rgba(184, 164, 245, 0.05)'],
        trend: '+12%',
        trendUp: true,
        subtitle: 'Last night',
      },
      {
        id: '2',
        title: 'Mood',
        value: getMoodScore(checkIn.mood),
        unit: '/10',
        icon: 'happy',
        color: '#6bcf9b',
        gradient: ['rgba(107, 207, 155, 0.2)', 'rgba(107, 207, 155, 0.05)'],
        trend: '+5%',
        trendUp: true,
        subtitle: 'Today',
      },
      {
        id: '3',
        title: 'Stress',
        value: checkIn.stress_level?.toString() || '0',
        unit: '/10',
        icon: 'water',
        color: '#4fb3b4',
        gradient: ['rgba(79, 179, 180, 0.2)', 'rgba(79, 179, 180, 0.05)'],
        trend: '-8%',
        trendUp: false,
        subtitle: 'Current',
      },
      {
        id: '4',
        title: 'Energy',
        value: checkIn.energy_level?.toString() || '0',
        unit: '/10',
        icon: 'flash',
        color: '#6bcf9b',
        gradient: ['rgba(107, 207, 155, 0.2)', 'rgba(107, 207, 155, 0.05)'],
        trend: '+15%',
        trendUp: true,
        subtitle: 'Today',
      },
    ];
  };

  // ==================== API FUNCTIONS ====================

  const checkAuthentication = async (): Promise<boolean> => {
    try {
      console.log('🔐 Checking authentication...');
      const token = await SecureStore.getItemAsync('authToken');

      if (!token) {
        console.error('❌ No token found');
        setIsAuthenticated(false);
        Alert.alert('Authentication Required', 'Please login to continue.', [
          {
            text: 'Go to Login',
            onPress: () => router.replace('/(auth)/Auth'),
          },
        ]);
        return false;
      }

      console.log('✅ Token found');
      setIsAuthenticated(true);
      return true;
    } catch (error) {
      console.error('❌ Auth check error:', error);
      setIsAuthenticated(false);
      return false;
    }
  };

  const fetchUserData = async (): Promise<void> => {
    try {
      console.log('👤 Fetching user data...');

      // Get user info
      const userResponse = await authAPI.me();
      
      // Get user stats
      const statsResponse = await profileAPI.getStats();

      setData((prev) => ({
        ...prev,
        user: userResponse.user,
        userStats: statsResponse,
      }));

      console.log('✅ User data loaded:', userResponse.user.name);
    } catch (error: any) {
      console.error('❌ Error fetching user data:', error);
      throw error;
    }
  };

  const fetchPulseScoreData = async (): Promise<void> => {
    try {
      console.log('📊 Fetching pulse score data...');

      // Get today's pulse score
      const todayResponse = await pulseScoreAPI.getToday();

      // Get weekly trends
      const trendsResponse = await pulseScoreAPI.getTrends(7);

      setData((prev) => ({
        ...prev,
        todayPulseScore: todayResponse.score,
        weeklyTrends: trendsResponse.data,
      }));

      console.log(
        '✅ Pulse score loaded:',
        todayResponse.score?.total_score || 'No score'
      );
    } catch (error: any) {
      console.error('❌ Error fetching pulse score:', error);
      // Don't throw - allow dashboard to load
    }
  };

  const fetchCheckInData = async (): Promise<void> => {
    try {
      console.log('📝 Fetching check-in data...');

      const checkInResponse = await checkInAPI.getToday();

      const healthMetrics = checkInResponse.check_in
        ? calculateHealthMetrics(checkInResponse.check_in)
        : [];

      setData((prev) => ({
        ...prev,
        todayCheckIn: checkInResponse.check_in,
        healthMetrics,
      }));

      console.log(
        '✅ Check-in loaded:',
        checkInResponse.has_checked_in ? 'Yes' : 'No'
      );
    } catch (error: any) {
      console.error('❌ Error fetching check-in:', error);
      // Don't throw
    }
  };

  const fetchGoalsData = async (): Promise<void> => {
    try {
      console.log('🎯 Fetching goals data...');

      const goalsResponse = await goalsAPI.getUserGoals();

      setData((prev) => ({
        ...prev,
        userGoals: goalsResponse,
      }));

      console.log('✅ Goals loaded:', goalsResponse.length);
    } catch (error: any) {
      console.error('❌ Error fetching goals:', error);
      // Don't throw
    }
  };

  // ==================== MAIN FUNCTIONS ====================

  const initialize = useCallback(async () => {
    // Prevent multiple simultaneous initializations
    if (isInitializing.current) {
      console.log('⏭️ Already initializing, skipping...');
      return;
    }

    // Rate limiting: Don't fetch more than once every 5 seconds
    const now = Date.now();
    if (now - lastFetchTime.current < 5000) {
      console.log('⏭️ Rate limited, skipping...');
      return;
    }

    isInitializing.current = true;
    lastFetchTime.current = now;
    setIsLoading(true);
    setError(null);

    try {
      // 1. Check authentication
      const isAuth = await checkAuthentication();
      if (!isAuth) {
        return;
      }

      // 2. Fetch all data in parallel
      await Promise.all([
        fetchUserData(),
        fetchPulseScoreData(),
        fetchCheckInData(),
        fetchGoalsData(),
      ]);

      console.log('✅ Dashboard initialized successfully');
    } catch (error: any) {
      console.error('❌ Dashboard initialization error:', error);
      setError(error);

      if (error.status === 401) {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please login again.',
          [
            {
              text: 'Go to Login',
              onPress: () => {
                SecureStore.deleteItemAsync('authToken');
                router.replace('/(auth)/Auth');
              },
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to load dashboard. Please try again.');
      }
    } finally {
      setIsLoading(false);
      isInitializing.current = false;
    }
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await initialize();
    setIsRefreshing(false);
  }, [initialize]);

  // ==================== INDIVIDUAL REFETCH FUNCTIONS ====================

  const refetchUser = useCallback(async () => {
    try {
      await fetchUserData();
    } catch (error) {
      console.error('Failed to refetch user:', error);
    }
  }, []);

  const refetchPulseScore = useCallback(async () => {
    try {
      await fetchPulseScoreData();
    } catch (error) {
      console.error('Failed to refetch pulse score:', error);
    }
  }, []);

  const refetchCheckIn = useCallback(async () => {
    try {
      await fetchCheckInData();
    } catch (error) {
      console.error('Failed to refetch check-in:', error);
    }
  }, []);

  const refetchGoals = useCallback(async () => {
    try {
      await fetchGoalsData();
    } catch (error) {
      console.error('Failed to refetch goals:', error);
    }
  }, []);

  // ==================== EFFECTS ====================

  useEffect(() => {
    initialize();
  }, [initialize]);

  // ==================== RETURN ====================

  return {
    // Data
    data,

    // States
    isLoading,
    isRefreshing,
    isAuthenticated,
    error,

    // Actions
    refresh,
    refetchUser,
    refetchPulseScore,
    refetchCheckIn,
    refetchGoals,

    // Computed
    pulseScoreStatus,
    streakDays,
    completedGoalsCount,
    activeGoalsCount,
  };
}

// ==================== HELPER HOOK ====================

import { useMemo } from 'react';

/**
 * Hook pour formater les données de tendance hebdomadaire
 */
export function useWeeklyTrendData(weeklyTrends: any[]) {
  return useMemo(() => {
    if (weeklyTrends.length === 0) return [];

    return weeklyTrends.map((item, index) => ({
      day: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
      value: item.total,
      label: new Date(item.date).toLocaleDateString('en-US', { weekday: 'narrow' }),
      isToday: index === weeklyTrends.length - 1,
    }));
  }, [weeklyTrends]);
}

/**
 * Hook pour calculer le progrès des objectifs
 */
export function useGoalsProgress(userGoals: Goal[]) {
  return useMemo(() => {
    const activeGoals = userGoals.filter((g) => g.pivot?.status === 'active');
    const totalGoals = activeGoals.length;
    const completedGoals = activeGoals.filter(
      (g) => (g.pivot?.progress || 0) >= 100
    ).length;
    const progress = totalGoals > 0 ? completedGoals / totalGoals : 0;

    return {
      activeGoals,
      totalGoals,
      completedGoals,
      progress,
    };
  }, [userGoals]);
}
