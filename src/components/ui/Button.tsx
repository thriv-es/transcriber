import React from 'react';
import { cn } from '../../utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-thrive text-white hover:bg-thrive-deep hover:-translate-y-px shadow-sm hover:shadow-md',
  secondary:
    'bg-transparent text-ink-primary border border-line-strong hover:bg-ink-primary hover:text-surface-raised',
  ghost:
    'bg-transparent text-ink-secondary hover:text-ink-primary hover:bg-surface-sunken',
  danger:
    'bg-red-600 text-white hover:bg-red-700 hover:-translate-y-px shadow-sm hover:shadow-md',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm rounded-sm',
  md: 'h-11 px-4 text-[15px] rounded-md',
  lg: 'h-[52px] px-6 text-base rounded-md',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-medium gap-2 select-none',
        'transition-[transform,background-color,color,border-color,box-shadow] duration-thrive ease-thrive',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base',
        'disabled:opacity-50 disabled:pointer-events-none',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
