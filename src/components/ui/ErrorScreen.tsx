import React from 'react';
import { Button } from './Button';

interface ErrorScreenProps {
  error: string;
  onRetry?: () => void;
  title?: string;
}

export const ErrorScreen: React.FC<ErrorScreenProps> = ({
  error,
  onRetry,
  title = 'Something went wrong',
}) => {
  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center p-s-5">
      <div className="max-w-md w-full text-center animate-fade-in">
        <div className="mb-s-6 flex justify-center">
          <div className="w-14 h-14 rounded-pill bg-thrive-soft text-thrive-deep flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
        </div>

        <p className="text-eyebrow mb-s-2">Error</p>
        <h1 className="font-serif text-3xl text-ink-primary mb-s-3">{title}</h1>
        <p className="text-ink-secondary mb-s-6">{error}</p>

        {onRetry && (
          <Button onClick={onRetry} className="w-full">
            Try again
          </Button>
        )}
      </div>
    </div>
  );
};
