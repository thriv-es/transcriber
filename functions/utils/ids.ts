/**
 * Generate a short, URL-safe id with a domain prefix.
 */
export function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 11);
  return `${prefix}_${Date.now()}_${random}`;
}

/**
 * Read a device id from the X-Device-ID header, falling back to a generated one.
 */
export function getDeviceId(request: Request, { anonymous = true }: { anonymous?: boolean } = {}): string {
  const fromHeader = request.headers.get('x-device-id');
  if (fromHeader) return fromHeader;
  if (anonymous) return `anon_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  return 'anonymous';
}
