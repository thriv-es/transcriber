/**
 * Stable per-browser id used for anon device auth.
 * Survives reloads via localStorage.
 */
const STORAGE_KEY = 'transcriber_device_id';

export function getDeviceId(): string {
  if (typeof localStorage === 'undefined') return 'server';

  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const newId = `dev_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  localStorage.setItem(STORAGE_KEY, newId);
  return newId;
}

export function resetDeviceId(): string {
  if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
  return getDeviceId();
}
