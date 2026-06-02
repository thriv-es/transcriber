import { type Env } from '../types/env';
import { TranscriberDatabaseService } from '../db/transcriber-client';
import { TranscriptionService } from '../services/transcription-service';
import { WhisperService } from '../services/whisper-service';

/**
 * Build the full backend service stack from a Pages Function env.
 * Every handler should go through this so the wiring lives in one place.
 */
export function getServices(env: Env) {
  const db = new TranscriberDatabaseService(env.TRANSCRIBER_DB);
  return {
    transcriptions: new TranscriptionService(db.getTranscriberDb()),
    whisper: new WhisperService(env),
  };
}

export type Services = ReturnType<typeof getServices>;
