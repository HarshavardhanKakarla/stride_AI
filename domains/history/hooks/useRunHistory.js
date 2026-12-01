/**
 * @fileoverview Hook for loading and deleting locally stored runs from SQLite.
 */

import { useCallback, useEffect } from 'react';
import { useHistoryStore } from '../store/historyStore';
import { getAllRuns, deleteRun } from '../../../platform/database/repositories/runRepository';

export function useRunHistory() {
  const runs = useHistoryStore((s) => s.runs);
  const filterAngle = useHistoryStore((s) => s.filterAngle);
  const isLoading = useHistoryStore((s) => s.isLoading);
  const error = useHistoryStore((s) => s.error);
  const setRuns = useHistoryStore((s) => s.setRuns);
  const setFilterAngle = useHistoryStore((s) => s.setFilterAngle);
  const setLoading = useHistoryStore((s) => s.setLoading);
  const setError = useHistoryStore((s) => s.setError);
  const removeRun = useHistoryStore((s) => s.removeRun);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllRuns(
        filterAngle === 'all' ? {} : { cameraAngle: filterAngle }
      );
      setRuns(list);
    } catch (err) {
      setError(err?.message || 'Unable to load run history');
    }
  }, [filterAngle, setLoading, setRuns, setError]);

  const handleDeleteRun = useCallback(
    async (runId) => {
      try {
        await deleteRun(runId);
        removeRun(runId);
      } catch (err) {
        setError(err?.message || 'Failed to delete run');
      }
    },
    [removeRun, setError]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    runs,
    filterAngle,
    isLoading,
    error,
    setFilterAngle,
    refresh,
    deleteRun: handleDeleteRun,
  };
}

