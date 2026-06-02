import { useState, useEffect, useCallback } from 'react';
import { transcriptionClient } from '../utils/transcriptionClient';
import { logger } from '../utils/logger';
import type {
  Transcription,
  TranscriptionStats,
  TranscriptionUploadOptions,
} from '@/types/transcription';

interface UseTranscriptionsOptions {
  enabled?: boolean;
}

interface UseTranscriptionsReturn {
  transcriptions: Transcription[];
  stats: TranscriptionStats | null;
  isLoading: boolean;
  error: string | null;
  uploadProgress: number | null;
  uploadTranscription: (file: File, options?: TranscriptionUploadOptions) => Promise<Transcription>;
  deleteTranscription: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export const useTranscriptions = (options: UseTranscriptionsOptions = {}): UseTranscriptionsReturn => {
  const { enabled = true } = options;
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [stats, setStats] = useState<TranscriptionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const fetchTranscriptions = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const { transcriptions: list } = await transcriptionClient.listTranscriptions(1, 50);
      setTranscriptions(list);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch transcriptions';
      setError(message);
      logger.error('useTranscriptions', 'Fetch failed', { error: err });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      setStats(await transcriptionClient.getStats());
    } catch (err) {
      logger.error('useTranscriptions', 'Stats fetch failed', { error: err });
    }
  }, []);

  const uploadTranscription = useCallback(
    async (file: File, opts?: TranscriptionUploadOptions): Promise<Transcription> => {
      try {
        setUploadProgress(0);
        setError(null);

        // Optimistic progress; the XHR's actual `upload.onprogress` will refine this.
        const ticker = setInterval(() => {
          setUploadProgress((prev) => (prev === null ? 10 : prev >= 90 ? 90 : prev + 10));
        }, 200);

        const transcription = await transcriptionClient.uploadTranscription(file, opts, (p) => {
          setUploadProgress(p.percentage);
        });

        clearInterval(ticker);
        setUploadProgress(100);
        setTranscriptions((prev) => [transcription, ...prev]);
        await fetchStats();
        setTimeout(() => setUploadProgress(null), 1000);

        return transcription;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setError(message);
        setUploadProgress(null);
        throw err;
      }
    },
    [fetchStats],
  );

  const deleteTranscription = useCallback(
    async (id: string) => {
      try {
        setError(null);
        await transcriptionClient.deleteTranscription(id);
        setTranscriptions((prev) => prev.filter((t) => t.id !== id));
        await fetchStats();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Delete failed';
        setError(message);
        throw err;
      }
    },
    [fetchStats],
  );

  const refresh = useCallback(async () => {
    await Promise.all([fetchTranscriptions(), fetchStats()]);
  }, [fetchTranscriptions, fetchStats]);

  useEffect(() => {
    if (enabled) refresh();
  }, [enabled, refresh]);

  return {
    transcriptions,
    stats,
    isLoading,
    error,
    uploadProgress,
    uploadTranscription,
    deleteTranscription,
    refresh,
  };
};
