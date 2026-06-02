import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TopNavigation } from '../ui/TopNavigation';
import { LoadingScreen } from '../ui/LoadingScreen';
import { ErrorScreen } from '../ui/ErrorScreen';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { KaraokePlayer } from './KaraokePlayer';
import { ArrowLeft, FileText, Play, BarChart3, TrendingUp, Clock, Hash, Globe, Trash2 } from 'lucide-react';
import { transcriptionClient } from '../../utils/transcriptionClient';
import { cn } from '../../utils/cn';
import { formatDuration, formatSpeakerName, getSpeakerClasses } from '../../utils/format';
import { formatDistanceToNow } from 'date-fns';
import type { Transcription, TranscriptSegment } from '../../types/transcription';

type TabType = 'transcript' | 'karaoke' | 'analysis' | 'performance';

export const TranscriptionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [transcription, setTranscription] = useState<Transcription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('transcript');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setIsLoading(true);
        setTranscription(await transcriptionClient.getTranscription(id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load transcription');
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!id || !transcription) return;
    if (!confirm('Are you sure you want to delete this transcription? This action cannot be undone.')) return;
    try {
      setIsDeleting(true);
      await transcriptionClient.deleteTranscription(id);
      navigate('/');
    } catch (err) {
      alert(`Delete failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setIsDeleting(false);
    }
  };

  if (isLoading) return <LoadingScreen />;
  if (error || !transcription) {
    return <ErrorScreen error={error || 'Transcription not found'} onRetry={() => navigate('/')} />;
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'transcript', label: 'Transcript', icon: <FileText className="w-4 h-4" /> },
    { id: 'karaoke', label: 'Karaoke', icon: <Play className="w-4 h-4" /> },
    { id: 'analysis', label: 'Analysis', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'performance', label: 'Performance', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-surface-base">
      <TopNavigation
        rightContent={
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">{isDeleting ? 'Deleting…' : 'Delete'}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
          </div>
        }
      />

      <main className="flex-1">
        <div className="max-w-wrap mx-auto px-s-5 sm:px-s-6 py-s-8">
          <Card className="mb-s-6">
            <div className="mb-s-5">
              <p className="text-eyebrow mb-s-2">Transcription</p>
              <h1 className="font-serif text-balance">{transcription.metadata?.file_name || 'Call transcription'}</h1>
              <p className="text-sm text-ink-muted font-mono-ui mt-s-2">
                Uploaded {formatDistanceToNow(new Date(transcription.createdAt), { addSuffix: true })}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-s-3">
              <MetaTile
                icon={<Clock className="w-4 h-4" />}
                label="Duration"
                value={formatDuration(transcription.duration)}
                tone="signal"
              />
              <MetaTile
                icon={<Hash className="w-4 h-4" />}
                label="Words"
                value={String(transcription.metadata?.whisper?.word_count || transcription.segments?.length || 0)}
                tone="thrive"
              />
              <MetaTile
                icon={<Globe className="w-4 h-4" />}
                label="Language"
                value={transcription.language?.toUpperCase() || '—'}
                tone="sun"
              />
              <MetaTile
                icon={<FileText className="w-4 h-4" />}
                label="Format"
                value={transcription.audioFormat.toUpperCase()}
                tone="ink"
              />
            </div>
          </Card>

          <div className="mb-s-5 border-b border-line">
            <div className="flex gap-1 overflow-x-auto" role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'inline-flex items-center gap-2 px-4 py-3 border-b-2 -mb-px text-sm',
                    'transition-colors duration-thrive ease-thrive whitespace-nowrap',
                    activeTab === tab.id
                      ? 'border-thrive text-thrive font-medium'
                      : 'border-transparent text-ink-muted hover:text-ink-primary',
                  )}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Card>
            {activeTab === 'transcript' && <TranscriptTab transcription={transcription} />}
            {activeTab === 'karaoke' && <KaraokeTab transcription={transcription} />}
            {activeTab === 'analysis' && <EmptyState icon={<BarChart3 className="w-6 h-6" />} title="Call analysis" body="AI-powered analysis including sentiment, emotions, call outcome, and key insights. Coming soon." />}
            {activeTab === 'performance' && <EmptyState icon={<TrendingUp className="w-6 h-6" />} title="Performance & recommendations" body="Personalized coaching and recommendations based on call performance. Coming soon." />}
          </Card>
        </div>
      </main>
    </div>
  );
};

interface MetaTileProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: 'thrive' | 'signal' | 'sun' | 'ink';
}

const metaToneClasses: Record<MetaTileProps['tone'], string> = {
  thrive: 'bg-thrive-soft text-thrive-deep',
  signal: 'bg-signal/10 text-signal',
  sun: 'bg-sun/15 text-amber-700 dark:text-sun',
  ink: 'bg-surface-sunken text-ink-primary',
};

const MetaTile: React.FC<MetaTileProps> = ({ icon, label, value, tone }) => (
  <div className="rounded-sm bg-surface-base border border-line p-s-3 flex items-center gap-s-3">
    <div className={cn('w-9 h-9 rounded-sm flex items-center justify-center flex-shrink-0', metaToneClasses[tone])}>{icon}</div>
    <div className="min-w-0">
      <p className="text-eyebrow mb-0.5">{label}</p>
      <p className="text-sm font-medium text-ink-primary font-mono-ui truncate">{value}</p>
    </div>
  </div>
);

const formatTimestamp = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const TranscriptTab: React.FC<{ transcription: Transcription }> = ({ transcription }) => {
  const segments = (transcription.metadata?.structured?.transcript ?? []) as TranscriptSegment[];
  const hasSpeakerInfo = segments.length > 0 && 'speaker' in (segments[0] ?? {});

  return (
    <div className="space-y-s-5">
      <div>
        <p className="text-eyebrow mb-s-1">Full transcript</p>
        <h2 className="font-serif text-2xl text-ink-primary mb-s-2">Conversation</h2>
        <p className="text-sm text-ink-secondary">
          {hasSpeakerInfo ? 'The conversation has been labeled by speaker for easier analysis.' : 'View the complete transcription below.'}
        </p>
      </div>

      {segments.length > 0 && hasSpeakerInfo ? (
        <div className="space-y-2">
          {segments.map((segment, index) => (
            <div
              key={index}
              className="group rounded-sm bg-surface-raised border border-line hover:border-ink-primary p-s-3 flex items-start gap-s-3 transition-colors duration-thrive ease-thrive"
            >
              <div className="flex-shrink-0 w-14 pt-0.5">
                <span className="text-xs text-ink-muted font-mono-ui">{formatTimestamp(segment.timestamp ?? 0)}</span>
              </div>
              <div className="flex-shrink-0">
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 h-5 rounded-pill text-[11px] font-mono-ui uppercase tracking-wider border',
                    getSpeakerClasses(segment.speaker),
                  )}
                >
                  {formatSpeakerName(segment.speaker)}
                </span>
              </div>
              <p className="flex-1 text-ink-primary leading-relaxed text-[15px]">{segment.text}</p>
              {segment.confidence ? (
                <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-thrive ease-thrive">
                  <span className="text-xs text-ink-muted font-mono-ui">{Math.round(segment.confidence * 100)}%</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {(transcription.text ?? '').split(/(?<=[.!?])\s+/).map((sentence, index) => (
            <div key={index} className="p-s-3 rounded-sm bg-surface-raised border border-line">
              <p className="text-ink-primary leading-relaxed text-[15px]">{sentence}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const KaraokeTab: React.FC<{ transcription: Transcription }> = ({ transcription }) => (
  <div className="-m-6">
    <KaraokePlayer
      audioUrl={transcription.recording}
      vttContent={transcription.metadata?.whisper?.vtt ?? ''}
      transcript={(transcription.metadata?.structured?.transcript ?? []) as TranscriptSegment[]}
    />
  </div>
);

const EmptyState: React.FC<{ icon: React.ReactNode; title: string; body: string }> = ({ icon, title, body }) => (
  <div className="text-center py-s-9 max-w-md mx-auto">
    <div className="w-14 h-14 rounded-pill bg-thrive-soft text-thrive-deep flex items-center justify-center mx-auto mb-s-4">{icon}</div>
    <h3 className="font-serif text-2xl text-ink-primary mb-s-2">{title}</h3>
    <p className="text-ink-secondary">{body}</p>
  </div>
);
