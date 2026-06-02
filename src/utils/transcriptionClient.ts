import type {
  Transcription,
  TranscriptionListResponse,
  TranscriptionStats,
  TranscriptionUploadOptions,
  TranscriptionUploadProgress,
} from '@/types/transcription';
import { getDeviceId } from './device-id';

export class TranscriptionClient {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = getBaseUrl();
  }

  uploadTranscription(
    file: File,
    options: TranscriptionUploadOptions = {},
    onProgress?: (progress: TranscriptionUploadProgress) => void,
  ): Promise<Transcription> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const formData = new FormData();
      formData.append('audio', file);
      if (options.language) formData.append('language', options.language);
      if (options.title) formData.append('title', options.title);
      if (options.description) formData.append('description', options.description);
      if (options.personaId) formData.append('persona_id', options.personaId);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress({
            loaded: event.loaded,
            total: event.total,
            percentage: Math.round((event.loaded / event.total) * 100),
          });
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            reject(new Error('Invalid response format'));
          }
        } else {
          reject(new Error(parseError(xhr.responseText) || `Upload failed with status ${xhr.status}`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error'));

      xhr.open('POST', `${this.baseUrl}/transcribe`);
      xhr.setRequestHeader('X-Device-ID', getDeviceId());
      xhr.send(formData);
    });
  }

  async listTranscriptions(page = 1, pageSize = 10): Promise<TranscriptionListResponse> {
    const response = await fetch(
      `${this.baseUrl}/transcriptions?page=${page}&pageSize=${pageSize}`,
      { headers: this.jsonHeaders() },
    );
    if (!response.ok) throw new Error('Failed to fetch transcriptions');
    return response.json();
  }

  async getTranscription(id: string): Promise<Transcription> {
    const response = await fetch(`${this.baseUrl}/transcriptions/${id}`, { headers: this.jsonHeaders() });
    if (!response.ok) throw new Error('Failed to fetch transcription');
    return response.json();
  }

  async deleteTranscription(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/transcriptions/${id}`, {
      method: 'DELETE',
      headers: this.jsonHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete transcription');
  }

  async getStats(): Promise<TranscriptionStats> {
    const response = await fetch(`${this.baseUrl}/transcriptions/stats`, { headers: this.jsonHeaders() });
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  }

  private jsonHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'X-Device-ID': getDeviceId(),
    };
  }
}

function getBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const { hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return import.meta.env.VITE_API_URL || 'http://localhost:8788/api';
    }
  }
  return import.meta.env.VITE_API_URL || '/api';
}

function parseError(body: string): string | null {
  try {
    const data = JSON.parse(body) as { error?: string; message?: string };
    return data.error ?? data.message ?? null;
  } catch {
    return null;
  }
}

export const transcriptionClient = new TranscriptionClient();
