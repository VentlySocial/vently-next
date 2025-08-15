import { NextResponse } from 'next/server';
import { MobileErrorResponseDTO } from '@/dal/dto/mobile-error.dto';

export function respondWithError(
  message: string,
  status: number = 500,
  details?: string
): NextResponse<MobileErrorResponseDTO> {
  const errorResponse: MobileErrorResponseDTO = {
    error: message,
    ...(details && { details }),
    code: status
  };

  return NextResponse.json(errorResponse, { status });
}

// Common error responses for mobile API
export const MobileErrors = {
  unauthorized: () => respondWithError('Unauthorized', 401),
  forbidden: () => respondWithError('Forbidden', 403),
  notFound: (resource?: string) => 
    respondWithError(resource ? `${resource} not found` : 'Resource not found', 404),
  badRequest: (message: string) => respondWithError(message, 400),
  invalidToken: () => respondWithError('Invalid or expired token', 401),
  missingAuthHeader: () => respondWithError('Authorization header is required', 401),
  internalServerError: (details?: string) => 
    respondWithError('Internal server error', 500, details),
  validationError: (message: string) => respondWithError(`Validation error: ${message}`, 400)
} as const;
