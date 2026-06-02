/**
 * Domain error classes + a single helper to render them as JSON bodies.
 * The HTTP response itself is built by `errorResponse` in `./response` so
 * CORS headers are always applied.
 */

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Not found') {
    super(message, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export interface ErrorBody {
  error: string;
  code: string;
}

/** Render any thrown value as a uniform JSON error body. */
export function errorBody(error: unknown): ErrorBody {
  console.error('Error:', error);
  if (error instanceof AppError) {
    return { error: error.message, code: error.code ?? 'APP_ERROR' };
  }
  if (error instanceof Error) {
    return { error: error.message, code: 'INTERNAL_ERROR' };
  }
  return { error: 'An unexpected error occurred', code: 'INTERNAL_ERROR' };
}
