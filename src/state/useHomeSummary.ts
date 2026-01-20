import { useState, useEffect } from 'react';
import { db } from '@/storage/db';
import type { HomeSummary } from '@/models/types';
import { groupUpcomingCharges, calculateMonthlyTotal, getTrialAlerts } from '@/services/grouping';

/**
 * Hook to fetch and compute home summary data
 */
export function useHomeSummary(): {
  data: HomeSummary | null;
  loading: boolean;
  error: Error | null;
  refresh: () => void;
} {
  const [data, setData] = useState<HomeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all subscriptions
      const subscriptions = await db.subscriptions.toArray();

      // Compute home summary
      const groups = groupUpcomingCharges(subscriptions);
      const monthlyTotal = calculateMonthlyTotal(subscriptions);
      const trialAlerts = getTrialAlerts(subscriptions);

      setData({
        groups,
        monthlyTotal,
        trialAlerts,
      });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load home data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refresh: fetchData,
  };
}
