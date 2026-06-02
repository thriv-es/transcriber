import React from 'react';
import { Wordmark } from './Wordmark';
import { ThemeToggle } from './ThemeToggle';

interface TopNavigationProps {
  rightContent?: React.ReactNode;
}

export const TopNavigation: React.FC<TopNavigationProps> = ({ rightContent }) => (
  <header className="sticky top-0 z-30 h-16 bg-surface-raised/85 backdrop-blur-md border-b border-line">
    <div className="max-w-wrap mx-auto h-full px-s-5 sm:px-s-6 flex items-center justify-between gap-s-4">
      <a
        href="https://www.thriv.es"
        className="flex items-baseline gap-s-3 group"
        aria-label="thriv.es home"
      >
        <Wordmark size="lg" />
        <span className="hidden sm:inline-block h-5 w-px bg-line self-center" aria-hidden="true" />
        <span className="hidden sm:inline-block text-sm text-ink-secondary group-hover:text-ink-primary transition-colors duration-thrive ease-thrive self-center">
          Transcriber
        </span>
      </a>

      <div className="flex items-center gap-s-3">
        {rightContent}
        <ThemeToggle />
      </div>
    </div>
  </header>
);
