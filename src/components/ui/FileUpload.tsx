import React, { useCallback, useState } from 'react';
import { Upload, File, X } from 'lucide-react';
import { cn } from '../../utils/cn';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number;
  disabled?: boolean;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  accept = 'audio/*',
  maxSize = 100 * 1024 * 1024,
  disabled = false,
  className,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    if (maxSize && file.size > maxSize) {
      return `File size exceeds ${Math.round(maxSize / 1024 / 1024)}MB limit`;
    }

    if (accept && accept !== '*') {
      const acceptedTypes = accept.split(',').map(t => t.trim());
      const fileType = file.type;
      const fileExt = `.${file.name.split('.').pop()?.toLowerCase()}`;

      const isAccepted = acceptedTypes.some(type => {
        if (type.endsWith('/*')) {
          const category = type.split('/')[0];
          return fileType.startsWith(category + '/');
        }
        return type === fileType || type === fileExt;
      });

      if (!isAccepted) return 'File type not supported';
    }

    return null;
  }, [accept, maxSize]);

  const handleFile = useCallback((file: File) => {
    setError(null);
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSelectedFile(file);
    onFileSelect(file);
  }, [validateFile, onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFile(files[0]);
  }, [disabled, handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) handleFile(files[0]);
  }, [handleFile]);

  const handleClear = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className={cn('w-full', className)}>
      {!selectedFile ? (
        <label
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            'relative block rounded-md border-2 border-dashed p-s-7',
            'transition-colors duration-thrive ease-thrive cursor-pointer',
            isDragging && !disabled && 'border-thrive bg-thrive-soft/50',
            !isDragging && !disabled && 'border-line hover:border-thrive',
            disabled && 'border-line bg-surface-sunken cursor-not-allowed opacity-60'
          )}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileInput}
            disabled={disabled}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          />

          <div className="flex flex-col items-center justify-center gap-s-3 pointer-events-none">
            <div
              className={cn(
                'w-14 h-14 rounded-pill flex items-center justify-center transition-colors duration-thrive ease-thrive',
                isDragging ? 'bg-thrive text-white' : 'bg-thrive-soft text-thrive-deep'
              )}
            >
              <Upload className="w-6 h-6" />
            </div>

            <div className="text-center">
              <p className="font-serif text-xl text-ink-primary mb-1">
                {isDragging ? 'Drop to upload' : 'Upload audio'}
              </p>
              <p className="text-sm text-ink-secondary">
                Drag &amp; drop or click to browse
              </p>
              <p className="text-xs text-ink-muted font-mono-ui mt-s-2">
                WAV · MP3 · M4A · OGG · FLAC · up to 100MB
              </p>
            </div>
          </div>
        </label>
      ) : (
        <div className="rounded-md border border-line bg-surface-raised p-s-4 flex items-center gap-s-3">
          <div className="w-10 h-10 rounded-sm bg-thrive-soft text-thrive-deep flex items-center justify-center flex-shrink-0">
            <File className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink-primary truncate">{selectedFile.name}</p>
            <p className="text-xs text-ink-muted font-mono-ui">{formatFileSize(selectedFile.size)}</p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="p-1.5 rounded-sm text-ink-muted hover:text-ink-primary hover:bg-surface-sunken transition-colors duration-thrive ease-thrive disabled:opacity-50"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="mt-s-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};
