import type { ApiError } from '../types';
import { logger } from './logger';

/**
 * Type guard to check if an error is an API error
 */
export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}

/**
 * Extract a user-friendly error message from any error type
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return error.response?.data?.message ?? error.message ?? 'An error occurred';
  }
  
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String((error as { message: unknown }).message);
  }
  
  return 'An unknown error occurred';
}

/**
 * Handle API errors with logging and return user-friendly message
 */
export function handleApiError(
  error: unknown,
  defaultMessage = 'An error occurred'
): string {
  if (isApiError(error)) {
    const message = error.response?.data?.message;
    const status = error.response?.status;
    
    // Don't log sensitive errors in production
    logger.error('API Error:', { message, status, error });
    
    return message || defaultMessage;
  }
  
  if (typeof error === 'object' && error !== null && 'message' in error) {
    logger.error('Error:', error);
    return String((error as { message: unknown }).message);
  }
  
  return defaultMessage;
}
