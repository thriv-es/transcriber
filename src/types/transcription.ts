export interface Word {
  word: string;
  start: number;
  end: number;
  probability?: number;
}

export interface WhisperSegment {
  id?: number;
  start: number;
  end: number;
  text: string;
  words?: Word[];
}

export interface SpeakerSegment {
  speaker: string;
  start: number;
  end: number;
  text: string;
}

/**
 * A single diarised turn as returned in `metadata.structured.transcript`.
 * Distinct from `SpeakerSegment` (which uses `start` / `end`) because the
 * backend emits the position of the turn, not its bounds.
 */
export interface TranscriptSegment {
  speaker: string;
  text: string;
  timestamp: number;
  confidence: number;
}

export interface TranscriptionMetadata {
  vtt?: string;
  word_count?: number;
  segments?: WhisperSegment[];
  words?: Word[];
  file_name?: string;
  whisper?: {
    vtt?: string;
    segments?: WhisperSegment[];
    word_count?: number;
  };
  structured?: {
    transcript?: Array<{
      speaker: string;
      text: string;
      timestamp: number;
      confidence: number;
    }>;
  };
  [key: string]: unknown;
}

export interface Transcription {
  id: string;
  userId: string;
  personaId?: string;
  audioFormat: string;
  audioSizeBytes: number;
  audioDurationSeconds?: number;
  transcriptionText: string;
  language?: string;
  modelUsed: string;
  recording?: string;
  createdAt: string;
  metadata?: TranscriptionMetadata;
  // Computed/alias fields for frontend compatibility
  title?: string;
  description?: string;
  duration?: number;
  text?: string;
  segments?: WhisperSegment[];
  speakers?: SpeakerSegment[];
  sentiment?: string;
  emotions?: Record<string, number>;
  analysis?: TranscriptionAnalysis;
}

export interface TranscriptionListResponse {
  transcriptions: Transcription[];
  count?: number;
  offset?: number;
  limit?: number;
  total?: number;
  page?: number;
  pageSize?: number;
}

export interface TranscriptionStats {
  total: number;
  totalTranscriptions: number;
  totalDuration: number;
  totalWords: number;
  averageDuration: number;
  averageWordsPerMinute: number;
  languageBreakdown: Record<string, number>;
  recentActivity: {
    date: string;
    count: number;
    duration: number;
  }[];
}

export interface SentimentPoint {
  start: number;
  end: number;
  sentiment: string;
  score: number;
}

export interface EmotionChange {
  timestamp: number;
  emotion: string;
  intensity: number;
}

export interface TranscriptionAnalysis {
  sentiment: string;
  sentimentScore: number;
  keyTopics: string[];
  actionItems: string[];
  questions: string[];
  sentimentBySegment?: SentimentPoint[];
  emotionChanges?: EmotionChange[];
}

export interface PerformanceRecommendation {
  type: 'improvement' | 'strength' | 'tip';
  category: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export interface TranscriptionPerformance {
  clarity: number;
  pace: number;
  fillerWords: number;
  pauses: number;
  engagement: number;
  recommendations: PerformanceRecommendation[];
}

export interface TranscriptionUploadOptions {
  language?: string;
  title?: string;
  description?: string;
  personaId?: string;
}

export interface TranscriptionUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface TranscriptionFilters {
  language?: string;
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
}

export interface TranscriptionSort {
  field: 'createdAt' | 'duration' | 'title';
  direction: 'asc' | 'desc';
}
