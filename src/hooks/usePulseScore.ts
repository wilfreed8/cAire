import { useCallback } from 'react';
import { pulseScoreAPI } from '../api/pulseScore';
import { useAsync } from './useAsync';

export const useTodayPulseScore = () => {
  const { data, loading, error, execute } = useAsync(
    pulseScoreAPI.getToday,
    true
  );

  const refresh = useCallback(() => {
    execute();
  }, [execute]);

  return {
    score: data?.score || null,
    hasScore: data?.has_score || false,
    loading,
    error,
    refresh,
  };
};

export const usePulseScoreTrends = (days = 30) => {
  const { data, loading, error, execute } = useAsync(
    () => pulseScoreAPI.getTrends(days),
    true
  );

  const refresh = useCallback(() => {
    execute();
  }, [execute]);

  return {
    trends: data?.data || [],
    stats: data?.stats || { average: 0, trend: 'stable' },
    loading,
    error,
    refresh,
  };
};

export const useScoreBreakdown = (date?: string) => {
  const { data, loading, error, execute } = useAsync(
    () => pulseScoreAPI.getBreakdown(date),
    true
  );

  const refresh = useCallback(() => {
    execute();
  }, [execute]);

  return {
    breakdown: data || null,
    loading,
    error,
    refresh,
  };
};
