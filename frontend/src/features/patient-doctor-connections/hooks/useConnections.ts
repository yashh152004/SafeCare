import { useCallback, useEffect, useState } from 'react';
import { extractApiError } from '@/services/api';
import type { PatientDoctorConnection } from '@/types';
import { connectionService } from '../services/connectionService';

/** Loads the signed-in patient's or doctor's own connections. */
export function useConnections() {
  const [connections, setConnections] = useState<PatientDoctorConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setConnections(await connectionService.getMyConnections());
      setError(null);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { connections, loading, error, reload };
}
