import { useState, useEffect, useCallback } from 'react';
import { checkInAPI } from '../api/checkin';
import { CheckIn, CheckInFormData } from '../types/api';
import { useAsync } from './useAsync';

export const useTodayCheckIn = () => {
  const { data, loading, error, execute, setData } = useAsync(
    checkInAPI.getToday,
    true
  );

  const refresh = useCallback(() => {
    execute();
  }, [execute]);

  return {
    checkIn: data?.check_in || null,
    hasCheckedIn: data?.has_checked_in || false,
    loading,
    error,
    refresh,
    setCheckIn: (checkIn: CheckIn | null) =>
      setData({ check_in: checkIn, has_checked_in: !!checkIn }),
  };
};

export const useCheckIns = (page = 1, perPage = 30) => {
  const { data, loading, error, execute } = useAsync(
    () => checkInAPI.getAll(page, perPage),
    true
  );

  const refresh = useCallback(() => {
    execute();
  }, [execute]);

  return {
    checkIns: data?.data || [],
    pagination: {
      currentPage: data?.current_page || 1,
      lastPage: data?.last_page || 1,
      total: data?.total || 0,
      perPage: data?.per_page || perPage,
    },
    loading,
    error,
    refresh,
  };
};

export const useCreateCheckIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const createCheckIn = useCallback(async (data: CheckInFormData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await checkInAPI.create(data);
      setLoading(false);
      return response;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  }, []);

  return {
    createCheckIn,
    loading,
    error,
  };
};

export const useDeleteCheckIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const deleteCheckIn = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await checkInAPI.delete(id);
      setLoading(false);
      return response;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  }, []);

  return {
    deleteCheckIn,
    loading,
    error,
  };
};
