import { useCallback, useEffect, useState } from 'react';
import { extractApiError } from '@/services/api';
import type { MedicalRecord } from '@/types';
import { medicalRecordService } from '../services/medicalRecordService';

/** Loads the records the signed-in patient or doctor may see. */
export function useMedicalRecords() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setRecords(await medicalRecordService.list());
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

  return { records, loading, error, reload };
}
