/**
 * GET /api/transcriptions/stats
 * Aggregate stats for the current device's transcriptions.
 */

import { type Env } from '../../types/env';
import { corsPreflight, errorResponse, json } from '../../utils/response';
import { getDeviceId } from '../../utils/ids';
import { getServices } from '../../utils/services';

export async function onRequestGet({ request, env }: { request: Request; env: Env }): Promise<Response> {
  try {
    const deviceId = getDeviceId(request);
    const stats = await getServices(env).transcriptions.getStats(deviceId);
    return json(stats);
  } catch (error) {
    return errorResponse(error);
  }
}

export const onRequestOptions = () => corsPreflight();
