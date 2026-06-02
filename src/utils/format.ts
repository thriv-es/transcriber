/**
 * Front-end formatters and helpers shared across components.
 */

/** "1:23" — minutes:seconds, zero-padded. */
export function formatDuration(seconds: number | undefined | null): string {
  if (!seconds) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/** Capitalise a speaker label: "agent" -> "Agent". */
export function formatSpeakerName(speaker: string): string {
  return speaker.charAt(0).toUpperCase() + speaker.slice(1);
}

/**
 * Tailwind class set for a given speaker label.
 * Reps / agents get the thrive palette; customers / clients get the signal
 * palette. Everything else falls back to a neutral chip.
 */
const SPEAKER_CLASSES: Record<string, string> = {
  rep: 'bg-thrive-soft text-thrive-deep border-thrive/30',
  agent: 'bg-thrive-soft text-thrive-deep border-thrive/30',
  customer: 'bg-signal/10 text-signal border-signal/30',
  client: 'bg-signal/10 text-signal border-signal/30',
};

const FALLBACK_SPEAKER_CLASSES = 'bg-surface-sunken text-ink-secondary border-line';

export function getSpeakerClasses(speaker: string): string {
  return SPEAKER_CLASSES[speaker.toLowerCase()] ?? FALLBACK_SPEAKER_CLASSES;
}
