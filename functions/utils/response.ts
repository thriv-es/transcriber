/**
 * JSON + CORS response helpers shared by all API handlers.
 */
import { corsHeaders, corsPreflight } from './cors';
import {
  AppError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  errorBody,
} from './error-handler';

export function json<T>(data: T, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
      ...(init.headers ?? {}),
    },
  });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof AppError) {
    return json(errorBody(error), { status: error.statusCode });
  }
  console.error('Error:', error);
  return json(errorBody(error), { status: 500 });
}

export { corsPreflight };
export { AppError, NotFoundError, UnauthorizedError, ValidationError };
