/**
 * GET / DELETE /api/transcriptions/:id
 * Fetch or delete a single transcription owned by the current device.
 */

import { type Env } from '../../types/env';
import { corsPreflight, errorResponse, json, NotFoundError } from '../../utils/response';
import { getDeviceId } from '../../utils/ids';
import { getServices } from '../../utils/services';

interface RouteContext {
  request: Request;
  env: Env;
  params: Record<string, string>;
}

export async function onRequest({ request, env, params }: RouteContext): Promise<Response> {
  try {
    const id = params.id;
    if (!id) throw new NotFoundError('Invalid transcription ID');

    const deviceId = getDeviceId(request);
    const service = getServices(env).transcriptions;

    if (request.method === 'GET') {
      const transcription = await service.getTranscription(id, deviceId);
      if (!transcription) throw new NotFoundError('Transcription not found');
      return json(transcription);
    }

    if (request.method === 'DELETE') {
      const deleted = await service.deleteTranscription(id, deviceId);
      if (!deleted) throw new NotFoundError('Transcription not found');
      return json({ success: true });
    }

    return json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'GET, DELETE' } });
  } catch (error) {
    return errorResponse(error);
  }
}

export const onRequestOptions = () => corsPreflight();
