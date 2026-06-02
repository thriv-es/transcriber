import React from 'react';
import { cn } from '../../utils/cn';

interface WordmarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'inverse';
}

// Matches the production nav: 35px / 500 weight / Source Serif 4 / ink-primary
// Other sizes scale relative to that.
const sizeMap = {
  sm: 'text-[22px]',
  md: 'text-[28px]',
  lg: 'text-[35px]',
} as const;

export const Wordmark: React.FC<WordmarkProps> = ({
  className,
  size = 'lg',
  tone = 'default',
}) => {
  return (
    <span
      className={cn(
        'wordmark inline-flex items-baseline font-serif font-medium leading-none select-none',
        'tracking-[-0.01em]',
        sizeMap[size],
        tone === 'inverse' ? 'text-surface-raised' : 'text-ink-primary',
        className
      )}
    >
      thriv<span className="wordmark-dot">.</span>es
    </span>
  );
};
