import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import { formatDuration, formatSpeakerName, getSpeakerClasses } from '../../utils/format';
import type { TranscriptSegment } from '../../types/transcription';

interface VTTCue {
  start: number;
  end: number;
  text: string;
}

interface KaraokePlayerProps {
  audioUrl?: string;
  vttContent: string;
  transcript: TranscriptSegment[];
}

export const KaraokePlayer: React.FC<KaraokePlayerProps> = ({
  audioUrl,
  vttContent,
  transcript,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [cues, setCues] = useState<VTTCue[]>([]);
  const activeSegmentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parsedCues: VTTCue[] = [];
    const lines = vttContent.split('\n');
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (line.includes('-->')) {
        const [startStr, endStr] = line.split('-->').map(s => s.trim());
        const start = parseVTTTime(startStr);
        const end = parseVTTTime(endStr);
        i++;
        if (i < lines.length) {
          const text = lines[i].trim();
          if (text) parsedCues.push({ start, end, text });
        }
      }
      i++;
    }
    setCues(parsedCues);
  }, [vttContent]);

  const parseVTTTime = (timeStr: string): number => {
    const parts = timeStr.split(':');
    if (parts.length === 2) {
      const [mins, secs] = parts;
      return parseFloat(mins) * 60 + parseFloat(secs);
    } else if (parts.length === 3) {
      const [hours, mins, secs] = parts;
      return parseFloat(hours) * 3600 + parseFloat(mins) * 60 + parseFloat(secs);
    }
    return 0;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);
    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.pause();
    else audio.play();
    setIsPlaying(!isPlaying);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = parseFloat(e.target.value);
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const vol = parseFloat(e.target.value);
    audio.volume = vol;
    setVolume(vol);
    if (vol > 0 && isMuted) {
      audio.muted = false;
      setIsMuted(false);
    }
  };

  const formatTime = formatDuration;

  const activeCues = cues.filter(cue => currentTime >= cue.start && currentTime < cue.end);

  const activeSegmentIndex = React.useMemo(() => {
    return transcript.findIndex((seg, idx) => {
      const segStart = seg.timestamp;
      const segEnd = transcript[idx + 1]?.timestamp || duration;
      return currentTime >= segStart && currentTime < segEnd;
    });
  }, [currentTime, transcript, duration]);

  const prevSegmentIndexRef = useRef(-1);

  useEffect(() => {
    const element = activeSegmentRef.current;
    if (!element || activeSegmentIndex < 0) return;
    const isMovingForward = activeSegmentIndex > prevSegmentIndexRef.current;
    prevSegmentIndexRef.current = activeSegmentIndex;
    if (!isMovingForward) return;
    setTimeout(() => {
      const container = element.closest('.overflow-y-auto');
      if (!container) return;
      const elementRect = element.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const isVisible = elementRect.top >= containerRect.top &&
                       elementRect.bottom <= containerRect.bottom - 50;
      if (!isVisible) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [activeSegmentIndex]);

  if (!audioUrl) {
    return (
      <div className="text-center py-s-9 max-w-md mx-auto">
        <div className="w-14 h-14 rounded-pill bg-surface-sunken text-ink-secondary flex items-center justify-center mx-auto mb-s-4">
          <VolumeX className="w-6 h-6" />
        </div>
        <h3 className="font-serif text-2xl text-ink-primary mb-s-2">Audio not available</h3>
        <p className="text-ink-secondary">The audio recording for this transcription is not available.</p>
      </div>
    );
  }

  return (
    <div className="p-s-6 space-y-s-5">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      <div className="rounded-md bg-surface-raised border border-line p-s-5">
        <div className="min-h-[80px] flex items-center justify-center mb-s-5">
          {activeCues.length > 0 ? (
            <p className="font-serif text-2xl text-thrive-deep text-center animate-fade-in">
              {activeCues.map(cue => cue.text).join(' ')}
            </p>
          ) : (
            <p className="text-ink-muted font-mono-ui text-sm">
              {isPlaying ? 'Playing…' : 'Press play to start'}
            </p>
          )}
        </div>

        <div className="mb-s-4">
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className={cn(
              'w-full h-1.5 rounded-pill appearance-none cursor-pointer',
              'bg-surface-sunken',
              '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4',
              '[&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:bg-thrive',
              '[&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-pill',
              '[&::-moz-range-thumb]:bg-thrive [&::-moz-range-thumb]:border-0'
            )}
          />
          <div className="flex justify-between text-xs text-ink-muted font-mono-ui mt-s-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => skip(-10)} aria-label="Rewind 10 seconds">
              <SkipBack className="w-4 h-4" />
            </Button>

            <Button
              onClick={togglePlay}
              className="w-12 h-12 rounded-pill"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </Button>

            <Button variant="ghost" size="sm" onClick={() => skip(10)} aria-label="Forward 10 seconds">
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2 rounded-sm text-ink-muted hover:text-ink-primary hover:bg-surface-sunken transition-colors duration-thrive ease-thrive"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className={cn(
                'w-24 h-1.5 rounded-pill appearance-none cursor-pointer',
                'bg-surface-sunken',
                '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3',
                '[&::-webkit-slider-thumb]:rounded-pill [&::-webkit-slider-thumb]:bg-ink-primary',
                '[&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-pill',
                '[&::-moz-range-thumb]:bg-ink-primary [&::-moz-range-thumb]:border-0'
              )}
            />
          </div>
        </div>
      </div>

      <div>
        <div className="sticky top-0 bg-surface-base py-s-2 mb-s-2 border-b border-line">
          <p className="text-eyebrow">Follow along</p>
        </div>

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {transcript.map((segment, index) => {
            const isActive = index === activeSegmentIndex;
            return (
              <div
                key={index}
                ref={isActive ? activeSegmentRef : null}
                className={cn(
                  'p-s-3 rounded-sm cursor-pointer',
                  'transition-[background-color,border-color,transform,box-shadow] duration-thrive ease-thrive',
                  isActive
                    ? 'bg-thrive-soft border-2 border-thrive shadow-[var(--shadow-sm)]'
                    : 'bg-surface-raised border border-line hover:border-ink-primary'
                )}
                onClick={() => {
                  if (audioRef.current) audioRef.current.currentTime = segment.timestamp;
                }}
              >
                <div className="flex items-start gap-s-3">
                  <div className="flex-shrink-0 w-14 pt-0.5">
                    <span className={cn(
                      'text-xs font-mono-ui',
                      isActive ? 'text-thrive-deep font-semibold' : 'text-ink-muted'
                    )}>
                      {formatTime(segment.timestamp)}
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    <span className={cn(
                      'inline-flex items-center px-2.5 h-5 rounded-pill text-[11px] font-mono-ui uppercase tracking-wider border',
                      getSpeakerClasses(segment.speaker)
                    )}>
                      {formatSpeakerName(segment.speaker)}
                    </span>
                  </div>
                  <p className={cn(
                    'flex-1 text-[15px] leading-relaxed',
                    isActive ? 'text-ink-primary font-medium' : 'text-ink-secondary'
                  )}>
                    {segment.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
