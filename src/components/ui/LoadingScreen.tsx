import React from 'react';
import { Wordmark } from './Wordmark';

interface LoadingScreenProps {
  message?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Loading…',
}) => {
  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center">
      <div className="text-center max-w-sm px-s-5 animate-fade-in">
        <div className="mb-s-6 flex justify-center">
          <Wordmark size="lg" />
        </div>

        <div className="flex justify-center gap-1.5 mb-s-4">
          <span className="w-1.5 h-1.5 rounded-pill bg-thrive animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 rounded-pill bg-thrive animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1.5 h-1.5 rounded-pill bg-thrive animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>

        <p className="text-sm text-ink-secondary font-mono-ui">{message}</p>
      </div>
    </div>
  );
};
