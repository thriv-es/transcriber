import { eq, desc, and } from 'drizzle-orm';
import { transcriptions, NewTranscription, Transcription } from '../db/schema';

/**
 * Transformed transcription with computed fields for frontend
 * Uses camelCase to match Drizzle ORM output
 */
export interface TransformedTranscription {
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
  createdAt: Date;
  metadata?: any;
  // Computed fields for frontend
  title?: string;
  description?: string;
  duration?: number;
  text?: string;
  segments?: any[];
  speakers?: any[];
  sentiment?: string;
  emotions?: Record<string, number>;
  analysis?: any;
}

/**
 * Transform a database transcription to include computed frontend fields
 */
function transformTranscription(t: Transcription): TransformedTranscription {
  const metadata = t.metadata as Record<string, any> || {};
  return {
    id: t.id,
    userId: t.userId,
    personaId: t.personaId ?? undefined,
    audioFormat: t.audioFormat,
    audioSizeBytes: t.audioSizeBytes,
    audioDurationSeconds: t.audioDurationSeconds ?? undefined,
    transcriptionText: t.transcriptionText,
    language: t.language ?? undefined,
    modelUsed: t.modelUsed,
    recording: t.recording ?? undefined,
    createdAt: t.createdAt,
    metadata: t.metadata,
    // Computed fields for frontend
    text: t.transcriptionText,
    duration: t.audioDurationSeconds ?? undefined,
    title: metadata?.file_name || `Transcription ${t.id.substring(0, 8)}`,
    description: metadata?.description,
    segments: metadata?.whisper?.segments || metadata?.segments,
    speakers: metadata?.structured?.transcript?.map((s: any) => ({
      speaker: s.speaker,
      start: s.timestamp,
      end: s.timestamp + 1,
      text: s.text,
    })),
    sentiment: metadata?.sentiment,
    emotions: metadata?.emotions,
    analysis: metadata?.analysis,
  };
}

/**
 * Transcription Service
 *
 * Manages transcription database operations including creation, retrieval,
 * and deletion of transcription records.
 */
export class TranscriptionService {
  private transcriberDb: any;

  constructor(transcriberDb: any) {
    this.transcriberDb = transcriberDb;
  }

  /**
   * Create a new transcription record
   */
  async createTranscription(data: NewTranscription): Promise<TransformedTranscription> {
    try {
      await this.transcriberDb.insert(transcriptions).values(data);

      const created = await this.transcriberDb.query.transcriptions.findFirst({
        where: eq(transcriptions.id, data.id),
      });

      if (!created) {
        throw new Error('Failed to create transcription');
      }

      console.log(`[TranscriptionService] Created transcription: ${created.id}`);
      return transformTranscription(created);
    } catch (error: any) {
      console.error('[TranscriptionService] Create error:', error);
      throw new Error(`Failed to create transcription: ${error.message}`);
    }
  }

  /**
   * Get a transcription by ID
   */
  async getTranscription(id: string, userId: string): Promise<TransformedTranscription | null> {
    try {
      const transcription = await this.transcriberDb.query.transcriptions.findFirst({
        where: and(
          eq(transcriptions.id, id),
          eq(transcriptions.userId, userId)
        ),
      });

      return transcription ? transformTranscription(transcription) : null;
    } catch (error: any) {
      console.error('[TranscriptionService] Get error:', error);
      throw new Error(`Failed to get transcription: ${error.message}`);
    }
  }

  /**
   * List transcriptions for a user
   */
  async listTranscriptions(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<TransformedTranscription[]> {
    try {
      const limit = options?.limit || 50;
      const offset = options?.offset || 0;

      const results = await this.transcriberDb
        .select()
        .from(transcriptions)
        .where(eq(transcriptions.userId, userId))
        .orderBy(desc(transcriptions.createdAt))
        .limit(limit)
        .offset(offset)
        .all();

      return results.map(transformTranscription);
    } catch (error: any) {
      console.error('[TranscriptionService] List error:', error);
      throw new Error(`Failed to list transcriptions: ${error.message}`);
    }
  }

  /**
   * Delete a transcription
   */
  async deleteTranscription(id: string, userId: string): Promise<boolean> {
    try {
      const transcription = await this.getTranscription(id, userId);
      if (!transcription) {
        return false;
      }

      await this.transcriberDb
        .delete(transcriptions)
        .where(eq(transcriptions.id, id));

      console.log(`[TranscriptionService] Deleted transcription: ${id}`);
      return true;
    } catch (error: any) {
      console.error('[TranscriptionService] Delete error:', error);
      throw new Error(`Failed to delete transcription: ${error.message}`);
    }
  }

  /**
   * Get transcription statistics for a user
   */
  async getStats(userId: string): Promise<{
    total: number;
    totalDuration: number;
    byLanguage: Record<string, number>;
    byFormat: Record<string, number>;
  }> {
    try {
      const allTranscriptions = await this.transcriberDb
        .select()
        .from(transcriptions)
        .where(eq(transcriptions.userId, userId))
        .all();

      const stats = {
        total: allTranscriptions.length,
        totalDuration: 0,
        byLanguage: {} as Record<string, number>,
        byFormat: {} as Record<string, number>,
      };

      allTranscriptions.forEach((t: Transcription) => {
        if (t.audioDurationSeconds) {
          stats.totalDuration += t.audioDurationSeconds;
        }

        const lang = t.language || 'unknown';
        stats.byLanguage[lang] = (stats.byLanguage[lang] || 0) + 1;
        stats.byFormat[t.audioFormat] = (stats.byFormat[t.audioFormat] || 0) + 1;
      });

      return stats;
    } catch (error: any) {
      console.error('[TranscriptionService] Stats error:', error);
      throw new Error(`Failed to get transcription stats: ${error.message}`);
    }
  }
}