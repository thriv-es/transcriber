/**
 * Whisper Service
 *
 * Transcribes audio by routing Cloudflare Workers AI's Whisper model through
 * a Cloudflare AI Gateway. This keeps the full Workers AI response shape
 * (`text`, `word_count`, `words`, `vtt`, `segments`, `transcription_info`)
 * while gaining the gateway's logging, caching, rate-limiting, and
 * unified billing.
 *
 * Endpoint:
 *   POST https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/run/{model}
 *   Authorization: Bearer {CF_AIG_TOKEN}
 *   cf-aig-gateway-id: {CF_AI_GATEWAY}
 *   Content-Type: application/json
 *   Body: { audio: <base64>, language?: string, task?: 'transcribe' | 'translate' }
 *
 * Note: the legacy `gateway.ai.cloudflare.com/v1/{account}/{gateway}/workers-ai/...`
 * URL rejects CF API tokens with 401 — the `/ai/run` REST endpoint is the
 * one that actually authenticates them.
 */

import type { Env } from '../types/env';

export type AudioFormat = 'wav' | 'mp3' | 'm4a' | 'ogg' | 'flac';
export type AudioFormatSource = 'magic_bytes' | 'extension';

export interface AudioFormatInfo {
  format: AudioFormat | 'unknown';
  isValid: boolean;
  detectedBy: AudioFormatSource | 'unknown';
}

export interface WhisperWord {
  word: string;
  start: number;
  end: number;
}

export interface WhisperTranscriptionResult {
  text: string;
  language?: string;
  word_count?: number;
  vtt?: string;
  words?: WhisperWord[];
  duration?: number;
}

const SUPPORTED_FORMATS: AudioFormat[] = ['wav', 'mp3', 'm4a', 'ogg', 'flac'];
const MAX_AUDIO_SIZE = 25 * 1024 * 1024; // 25 MB — Workers AI limit
const WHISPER_MODEL = '@cf/openai/whisper-large-v3-turbo';

export class WhisperService {
  constructor(private readonly env: Env) {}

  getMaxAudioSize(): number {
    return MAX_AUDIO_SIZE;
  }

  getSupportedFormats(): AudioFormat[] {
    return SUPPORTED_FORMATS;
  }

  /**
   * Detect the audio container from the first bytes, falling back to the
   * filename extension. Returns `unknown` when neither yields a match.
   */
  detectAudioFormat(audioData: ArrayBuffer, filename?: string): AudioFormatInfo {
    const bytes = new Uint8Array(audioData);

    // WAV: RIFF....WAVE
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45
    ) {
      return { format: 'wav', isValid: true, detectedBy: 'magic_bytes' };
    }

    // MP3: ID3 tag or frame sync 0xFFFB/FFF3/FFF2
    if (
      bytes.length >= 3 &&
      ((bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
        (bytes[0] === 0xff && (bytes[1] === 0xfb || bytes[1] === 0xf3 || bytes[1] === 0xf2)))
    ) {
      return { format: 'mp3', isValid: true, detectedBy: 'magic_bytes' };
    }

    // M4A/MP4: ....ftyp
    if (
      bytes.length >= 8 &&
      bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70
    ) {
      return { format: 'm4a', isValid: true, detectedBy: 'magic_bytes' };
    }

    // OGG: OggS
    if (
      bytes.length >= 4 &&
      bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53
    ) {
      return { format: 'ogg', isValid: true, detectedBy: 'magic_bytes' };
    }

    // FLAC: fLaC
    if (
      bytes.length >= 4 &&
      bytes[0] === 0x66 && bytes[1] === 0x4c && bytes[2] === 0x61 && bytes[3] === 0x43
    ) {
      return { format: 'flac', isValid: true, detectedBy: 'magic_bytes' };
    }

    if (filename) {
      const ext = filename.toLowerCase().split('.').pop() as AudioFormat | undefined;
      if (ext && SUPPORTED_FORMATS.includes(ext)) {
        return { format: ext, isValid: true, detectedBy: 'extension' };
      }
    }

    return { format: 'unknown', isValid: false, detectedBy: 'unknown' };
  }

  validateAudio(
    audioData: ArrayBuffer,
    filename?: string,
  ): { valid: true; format: AudioFormatInfo } | { valid: false; error: string; format?: AudioFormatInfo } {
    if (audioData.byteLength === 0) {
      return { valid: false, error: 'Audio file is empty' };
    }
    if (audioData.byteLength > MAX_AUDIO_SIZE) {
      return {
        valid: false,
        error: `Audio file too large (${(audioData.byteLength / 1024 / 1024).toFixed(2)}MB). Maximum size is 25MB`,
      };
    }

    const format = this.detectAudioFormat(audioData, filename);
    if (!format.isValid) {
      return {
        valid: false,
        error: `Unsupported audio format. Supported: ${SUPPORTED_FORMATS.join(', ')}`,
        format,
      };
    }
    return { valid: true, format };
  }

  /**
   * Transcribe an audio buffer through the Cloudflare AI Gateway.
   *
   * Uses the universal `/ai/run/{model}` REST endpoint — the `cfut_` token
   * scope is accepted there, whereas the legacy
   * `gateway.ai.cloudflare.com/v1/{account}/{gateway}/workers-ai/...` path
   * rejects it with 401.
   */
  async transcribe(
    audioData: ArrayBuffer,
    options?: { language?: string; task?: 'transcribe' | 'translate'; model?: string },
  ): Promise<WhisperTranscriptionResult> {
    const model = options?.model ?? WHISPER_MODEL;
    const url = `https://api.cloudflare.com/client/v4/accounts/${this.env.CF_ACCOUNT_ID}/ai/run/${model}`;

    const input: Record<string, unknown> = { audio: arrayBufferToBase64(audioData) };
    if (options?.language) input.language = options.language;
    if (options?.task) input.task = options.task;

    console.log(
      `[WhisperService] Transcribing ${(audioData.byteLength / 1024).toFixed(2)}KB via gateway=${this.env.CF_AI_GATEWAY}/${model}`,
    );

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.env.CF_AIG_TOKEN}`,
      'cf-aig-gateway-id': this.env.CF_AI_GATEWAY,
      'Content-Type': 'application/json',
    };

    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(input) });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new Error(`Whisper request failed (${response.status}): ${body || response.statusText}`);
    }

    const payload = (await response.json()) as {
      success?: boolean;
      result?: {
        text?: string;
        word_count?: number;
        words?: WhisperWord[];
        vtt?: string;
        transcription_info?: { language?: string; duration?: number };
      };
      errors?: Array<{ message: string }>;
    };

    if (payload.success === false) {
      const message = payload.errors?.map(e => e.message).join('; ') || 'Unknown gateway error';
      throw new Error(`Whisper request failed: ${message}`);
    }

    const result = payload.result ?? {};
    return {
      text: result.text ?? '',
      word_count: result.word_count,
      words: result.words,
      vtt: result.vtt,
      language: result.transcription_info?.language,
      duration: result.transcription_info?.duration ?? deriveDurationFromWords(result.words),
    };
  }
}

function deriveDurationFromWords(words?: WhisperWord[]): number | undefined {
  if (!words || words.length === 0) return undefined;
  return words[words.length - 1].end;
}

/**
 * Base64-encode an ArrayBuffer in fixed-size chunks. Avoids `btoa(String)`
 * blowing the call stack for large audio files.
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  return btoa(binary);
}
