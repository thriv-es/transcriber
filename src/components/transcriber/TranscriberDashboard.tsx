import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranscriptions } from '../../hooks/useTranscriptions';
import { TopNavigation } from '../ui/TopNavigation';
import { FileUpload } from '../ui/FileUpload';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { LoadingScreen } from '../ui/LoadingScreen';
import { ErrorScreen } from '../ui/ErrorScreen';
import { Upload, Search, Clock, FileText, TrendingUp, Trash2, Globe, Plus, Minus } from 'lucide-react';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/format';
import { formatDistanceToNow } from 'date-fns';
import type { Transcription } from '../../types/transcription';
import { LANGUAGE_OPTIONS, COMMON_LANGUAGES, WHISPER_LANGUAGES, type LanguageCode } from '../../constants/languages';

export const TranscriberDashboard: React.FC = () => {
  const {
    transcriptions,
    stats,
    isLoading,
    error,
    uploadProgress,
    uploadTranscription,
    deleteTranscription,
  } = useTranscriptions();

  const navigate = useNavigate();
  const [showUpload, setShowUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en');
  const [showAllLanguages, setShowAllLanguages] = useState(false);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setUploadError(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    try {
      setIsUploading(true);
      setUploadError(null);
      const transcription = await uploadTranscription(selectedFile, { language: selectedLanguage });
      navigate(`/${transcription.id}`);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this transcription?')) return;
    try {
      await deleteTranscription(id);
    } catch {
      /* surfaced via hook state */
    }
  };

  const filteredTranscriptions = transcriptions.filter(
    (t) =>
      (t.text ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.language?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (isLoading && transcriptions.length === 0) return <LoadingScreen />;

  const isNetworkError =
    error &&
    (error.includes('NetworkError') || error.includes('Failed to fetch') || error.includes('Network request failed'));
  if (error && transcriptions.length === 0 && !isNetworkError) {
    return <ErrorScreen error={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-surface-base">
      <TopNavigation />

      <main className="flex-1">
        <div className="max-w-wrap mx-auto px-s-5 sm:px-s-6 py-s-8 sm:py-s-9">
          <header className="mb-s-8">
            <p className="text-eyebrow mb-s-2">Studio tool</p>
            <h1 className="font-serif text-balance">Transcriber</h1>
            <p className="text-ink-secondary mt-s-3 max-w-wrap-narrow">
              Upload a call recording and get a speaker-labeled transcript, karaoke playback, and a chat analyst — all
              in one place.
            </p>
          </header>

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-s-4 mb-s-8">
              <StatTile eyebrow="Total calls" value={stats.total.toString()} icon={<FileText className="w-5 h-5" />} tone="thrive" />
              <StatTile
                eyebrow="Total duration"
                value={`${(stats.totalDuration / 3600).toFixed(1)}h`}
                icon={<Clock className="w-5 h-5" />}
                tone="signal"
              />
              <StatTile
                eyebrow="Avg per call"
                value={`${stats.total > 0 ? (stats.totalDuration / stats.total / 60).toFixed(1) : '0.0'}m`}
                icon={<TrendingUp className="w-5 h-5" />}
                tone="sun"
              />
            </div>
          )}

          {showUpload ? (
            <Card className="mb-s-8" variant="default">
              <div className="flex items-start justify-between mb-s-5">
                <div>
                  <p className="text-eyebrow mb-s-1">New transcription</p>
                  <h2 className="font-serif text-2xl text-ink-primary">Upload audio file</h2>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowUpload(false);
                    setSelectedFile(null);
                    setUploadError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>

              <div className="mb-s-5">
                <label className="flex items-center gap-2 text-eyebrow mb-s-3">
                  <Globe className="w-3.5 h-3.5" />
                  Audio language
                </label>

                <div className="mb-s-3">
                  <div className="flex flex-wrap gap-2">
                    {COMMON_LANGUAGES.map((code) => (
                      <button
                        key={code}
                        onClick={() => setSelectedLanguage(code)}
                        className={cn(
                          'h-9 px-3 rounded-sm text-sm font-medium',
                          'transition-colors duration-thrive ease-thrive',
                          'focus:outline-none focus-visible:ring-2 focus-visible:ring-signal',
                          selectedLanguage === code
                            ? 'bg-thrive text-white border border-thrive'
                            : 'bg-surface-raised text-ink-primary border border-line hover:border-ink-primary',
                        )}
                      >
                        {WHISPER_LANGUAGES[code]}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setShowAllLanguages(!showAllLanguages)}
                  className="inline-flex items-center gap-1.5 text-sm text-thrive hover:text-thrive-deep font-medium transition-colors duration-thrive ease-thrive"
                >
                  {showAllLanguages ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {showAllLanguages ? 'Hide all languages' : 'Show all languages'}
                </button>

                {showAllLanguages && (
                  <div className="mt-s-3 max-h-48 overflow-y-auto rounded-md border border-line">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 p-s-2">
                      {LANGUAGE_OPTIONS.map(({ code, name }) => (
                        <button
                          key={code}
                          onClick={() => {
                            setSelectedLanguage(code as LanguageCode);
                            setShowAllLanguages(false);
                          }}
                          className={cn(
                            'px-3 py-2 text-left text-sm rounded-sm',
                            'transition-colors duration-thrive ease-thrive',
                            selectedLanguage === code
                              ? 'bg-thrive-soft text-thrive-deep font-medium'
                              : 'hover:bg-surface-sunken text-ink-primary',
                          )}
                        >
                          <span className="font-medium">{name}</span>
                          <span className="text-xs text-ink-muted ml-1 font-mono-ui">{code}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-s-3 p-s-3 rounded-sm bg-surface-sunken border border-line">
                  <p className="text-eyebrow mb-1">Selected</p>
                  <p className="text-sm font-medium text-ink-primary font-mono-ui">
                    {WHISPER_LANGUAGES[selectedLanguage]} · {selectedLanguage}
                  </p>
                </div>
              </div>

              <FileUpload
                onFileSelect={handleFileSelect}
                accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac"
                disabled={isUploading}
                className="mb-s-4"
              />

              {uploadError && (
                <div className="mb-s-4 p-s-3 rounded-sm border border-red-300 bg-red-50 text-sm text-red-700">
                  {uploadError}
                </div>
              )}

              {uploadProgress !== null && (
                <div className="mb-s-4">
                  <div className="flex items-center justify-between text-sm text-ink-secondary mb-2">
                    <span>Uploading…</span>
                    <span className="font-mono-ui">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-pill bg-surface-sunken overflow-hidden">
                    <div className="h-full bg-thrive transition-[width] duration-300 ease-thrive" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              <Button onClick={handleUpload} disabled={!selectedFile || isUploading} className="w-full">
                {isUploading ? 'Transcribing…' : 'Transcribe audio'}
              </Button>
            </Card>
          ) : (
            <button
              onClick={() => setShowUpload(true)}
              className={cn(
                'w-full mb-s-8 rounded-md border-2 border-dashed border-line bg-surface-raised',
                'p-s-7 sm:p-s-8 group',
                'transition-[border-color,background-color,transform] duration-thrive ease-thrive',
                'hover:border-thrive hover:bg-thrive-soft/30',
              )}
            >
              <div className="flex flex-col items-center justify-center gap-s-3">
                <div className="w-14 h-14 rounded-pill bg-thrive-soft text-thrive-deep flex items-center justify-center group-hover:bg-thrive group-hover:text-white transition-colors duration-thrive ease-thrive">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <p className="font-serif text-2xl text-ink-primary mb-1">Upload a new recording</p>
                  <p className="text-sm text-ink-secondary">Click anywhere to start a new transcription</p>
                </div>
              </div>
            </button>
          )}

          <div className="mb-s-5 flex items-end justify-between gap-s-4">
            <div>
              <p className="text-eyebrow mb-s-1">Library</p>
              <h2 className="font-serif text-2xl text-ink-primary">Your transcriptions</h2>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Search transcriptions…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  'w-full h-10 pl-9 pr-4 rounded-sm bg-surface-raised border border-line',
                  'text-sm text-ink-primary placeholder:text-ink-muted',
                  'focus:outline-none focus:border-thrive focus:ring-2 focus:ring-thrive/20',
                  'transition-[border-color,box-shadow] duration-thrive ease-thrive',
                )}
              />
            </div>
          </div>

          <div className="space-y-s-3">
            {filteredTranscriptions.length === 0 ? (
              <Card className="text-center py-s-9" variant="sunken">
                <p className="text-ink-secondary font-mono-ui">
                  {searchQuery ? 'No transcriptions match your search' : 'No transcriptions yet — upload one to get started.'}
                </p>
              </Card>
            ) : (
              filteredTranscriptions.map((transcription) => (
                <TranscriptionCard
                  key={transcription.id}
                  transcription={transcription}
                  onClick={() => navigate(`/${transcription.id}`)}
                  onDelete={(e) => handleDelete(transcription.id, e)}
                />
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

interface StatTileProps {
  eyebrow: string;
  value: string;
  icon: React.ReactNode;
  tone: 'thrive' | 'signal' | 'sun';
}

const toneClasses: Record<StatTileProps['tone'], string> = {
  thrive: 'bg-thrive-soft text-thrive-deep',
  signal: 'bg-signal/10 text-signal',
  sun: 'bg-sun/15 text-amber-700 dark:text-sun',
};

const StatTile: React.FC<StatTileProps> = ({ eyebrow, value, icon, tone }) => (
  <Card className="p-s-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-eyebrow mb-s-2">{eyebrow}</p>
        <p className="font-serif text-3xl text-ink-primary leading-none">{value}</p>
      </div>
      <div className={cn('w-10 h-10 rounded-sm flex items-center justify-center', toneClasses[tone])}>{icon}</div>
    </div>
  </Card>
);

interface TranscriptionCardProps {
  transcription: Transcription;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

const TranscriptionCard: React.FC<TranscriptionCardProps> = ({ transcription, onClick, onDelete }) => {
  const wordCount =
    transcription.metadata?.word_count ||
    transcription.segments?.length ||
    0;

  const displayTitle = transcription.metadata?.file_name || `${(transcription.text ?? '').substring(0, 50)}…`;

  return (
    <Card className="p-s-5 group" interactive onClick={onClick}>
      <div className="flex items-start gap-s-4">
        <div className="w-10 h-10 rounded-sm bg-thrive-soft text-thrive-deep flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-s-3 mb-1.5 flex-wrap">
            <h3 className="font-serif text-lg text-ink-primary truncate min-w-0">{displayTitle}</h3>
            <span className="inline-flex items-center px-2 h-5 rounded-pill border border-line text-[11px] font-mono-ui text-ink-muted">
              {transcription.language?.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-s-3 text-sm text-ink-muted font-mono-ui">
            <span>{formatDuration(transcription.duration)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {wordCount} {wordCount === 1 ? 'segment' : 'segments'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatDistanceToNow(new Date(transcription.createdAt), { addSuffix: true })}</span>
          </div>
          <p className="text-sm text-ink-secondary line-clamp-2 mt-s-2">
            {(transcription.text ?? '').substring(0, 200)}…
          </p>
        </div>
        <button
          onClick={onDelete}
          className={cn(
            'flex-shrink-0 p-2 rounded-sm text-ink-muted',
            'opacity-0 group-hover:opacity-100 hover:text-red-600 hover:bg-red-50',
            'transition-[opacity,color,background-color] duration-thrive ease-thrive',
          )}
          aria-label="Delete transcription"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </Card>
  );
};
