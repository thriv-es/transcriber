/**
 * POST /api/transcribe
 * Upload and transcribe an audio file.
 *
 * Standalone service — auth is handled via the X-Device-ID header.
 */

import { type Env } from '../types/env';
import { corsPreflight, errorResponse, json, ValidationError } from '../utils/response';
import { getDeviceId, newId } from '../utils/ids';
import { getServices } from '../utils/services';

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const deviceId = getDeviceId(request);
    const { whisper, transcriptions } = getServices(env);

    const formData = await request.formData();
    const audioFile = formData.get('audio');
    if (typeof audioFile === 'string' || !audioFile || typeof (audioFile as File).arrayBuffer !== 'function') {
      throw new ValidationError('No audio file provided');
    }
    const file = audioFile as File;
    const language = formData.get('language')?.toString();
    const personaId = formData.get('persona_id')?.toString() ?? null;

    const audioData = await file.arrayBuffer();
    const validation = whisper.validateAudio(audioData, file.name);
    if (!validation.valid) {
      throw new ValidationError(validation.error);
    }

    console.log(`[transcribe] Processing ${file.name} (${file.size}B)`);

    const result = await whisper.transcribe(audioData, { language });
    console.log(`[transcribe] Completed: ${result.text.length} chars`);

    const recordingUrl = await uploadRecording(env, deviceId, file, audioData, validation.format?.format);

    const saved = await transcriptions.createTranscription({
      id: newId('trans'),
      userId: deviceId,
      personaId,
      audioFormat: validation.format?.format ?? 'unknown',
      audioSizeBytes: file.size,
      audioDurationSeconds: result.duration ?? 0,
      transcriptionText: result.text,
      language: result.language ?? language ?? 'en',
      modelUsed: '@cf/openai/whisper-large-v3-turbo',
      recording: recordingUrl,
      createdAt: new Date(),
      metadata: buildMetadata(file, result),
    });

    return json(saved, { status: 200 });
  } catch (error) {
    return errorResponse(error);
  }
}

export const onRequestOptions = () => corsPreflight();

async function uploadRecording(
  env: Env,
  deviceId: string,
  audioFile: File,
  audioData: ArrayBuffer,
  detectedFormat: string | undefined,
): Promise<string | null> {
  try {
    const key = `${deviceId}/${Date.now()}_${audioFile.name}`;
    await env.TRANSCRIBER_BUCKET.put(key, audioData, {
      httpMetadata: { contentType: audioFile.type || detectedFormat || 'audio/mpeg' },
    });
    return `https://records.thriv.es/${key}`;
  } catch (error) {
    console.error('[transcribe] R2 upload failed:', error);
    return null;
  }
}

function buildMetadata(
  audioFile: File,
  result: Awaited<ReturnType<ReturnType<typeof getServices>['whisper']['transcribe']>>,
) {
  const segments = (result.words ?? []).map(word => ({
    start: word.start,
    end: word.end,
    text: word.word,
  }));

  return {
    vtt: result.vtt,
    word_count: result.word_count,
    segments,
    words: result.words,
    file_name: audioFile.name,
    whisper: {
      vtt: result.vtt,
      word_count: result.word_count,
      segments,
    },
    structured: {
      transcript: (result.words ?? []).map((word, i) => ({
        speaker: i % 2 === 0 ? 'Agent' : 'Customer',
        text: word.word,
        timestamp: word.start,
        confidence: 0.9,
      })),
    },
  };
}
