/**
 * GET /api/transcriptions
 * List the current device's transcriptions (paginated).
 */

import { type Env } from '../../types/env';
import { corsPreflight, errorResponse, json } from '../../utils/response';
import { getDeviceId } from '../../utils/ids';
import { getServices } from '../../utils/services';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const deviceId = getDeviceId(request);
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') ?? String(DEFAULT_PAGE), 10) || DEFAULT_PAGE);
    const limit = Math.min(
      MAX_LIMIT,
      parseInt(url.searchParams.get('limit') ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
    );
    const offset = (page - 1) * limit;

    const transcriptions = await getServices(env).transcriptions.listTranscriptions(deviceId, { limit, offset });

    return json({ transcriptions, count: transcriptions.length, offset, limit, page });
  } catch (error) {
    return errorResponse(error);
  }
}

export const onRequestOptions = () => corsPreflight();
