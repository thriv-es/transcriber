import React from 'react';
import { cn } from '../../utils/cn';

type CardVariant = 'default' | 'featured' | 'sunken';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: CardVariant;
  interactive?: boolean;
  onClick?: () => void;
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-surface-raised border border-line shadow-[var(--shadow-sm)]',
  featured: 'bg-surface-raised border-2 border-thrive shadow-[var(--shadow-md)]',
  sunken: 'bg-surface-sunken border border-line',
};

export const Card: React.FC<CardProps> = ({
  children,
  className,
  variant = 'default',
  interactive,
  onClick,
}) => {
  const isInteractive = interactive || Boolean(onClick);

  return (
    <div
      className={cn(
        'rounded-md p-6 transition-[border-color,box-shadow,transform] duration-thrive ease-thrive',
        variantClasses[variant],
        isInteractive && 'cursor-pointer hover:border-ink-primary hover:shadow-[var(--shadow-md)]',
        className
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {children}
    </div>
  );
};
