/**
 * Logger utility that respects environment settings
 * Prevents sensitive data logging in production
 */

const isDevelopment = process.env.NODE_ENV === 'development';

export const logger = {
  /**
   * Log error messages
   * Only logs in development to prevent sensitive data exposure
   */
  error: (message: string, error?: unknown): void => {
    if (isDevelopment) {
      console.error(message, error);
    }
    // In production, you would send to error tracking service (e.g., Sentry)
  },

  /**
   * Log warning messages
   * Only logs in development
   */
  warn: (message: string, data?: unknown): void => {
    if (isDevelopment) {
      console.warn(message, data);
    }
  },

  /**
   * Log info messages
   * Only logs in development
   */
  info: (message: string, data?: unknown): void => {
    if (isDevelopment) {
      console.info(message, data);
    }
  },

  /**
   * Log debug messages
   * Only logs in development
   */
  debug: (message: string, data?: unknown): void => {
    if (isDevelopment) {
      console.debug(message, data);
    }
  },
};
