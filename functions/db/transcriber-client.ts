import { drizzle, DrizzleD1Database } from 'drizzle-orm/d1';
import * as transcriberSchema from './schema';

/**
 * Transcriber Database Service
 *
 * Manages access to the transcriber-db database for transcriptions and conversations.
 */
export class TranscriberDatabaseService {
  private transcriberDb: DrizzleD1Database<typeof transcriberSchema>;

  constructor(transcriberD1: D1Database) {
    this.transcriberDb = drizzle(transcriberD1, { schema: transcriberSchema });
  }

  /**
   * Get the transcriber database instance
   */
  getTranscriberDb(): DrizzleD1Database<typeof transcriberSchema> {
    return this.transcriberDb;
  }
}