/**
 * Tiny browser logger that respects DEV mode for verbose output
 * and always logs errors. Use a single instance per file/component.
 */
export const logger = {
  debug(context: string, message: string, data?: unknown) {
    if (import.meta.env.DEV) console.debug(`[${context}] ${message}`, data ?? '');
  },
  info(context: string, message: string, data?: unknown) {
    if (import.meta.env.DEV) console.log(`[${context}] ${message}`, data ?? '');
  },
  warn(context: string, message: string, data?: unknown) {
    if (import.meta.env.DEV) console.warn(`[${context}] ${message}`, data ?? '');
  },
  error(context: string, message: string, data?: unknown) {
    console.error(`[${context}] ${message}`, data ?? '');
  },
};
