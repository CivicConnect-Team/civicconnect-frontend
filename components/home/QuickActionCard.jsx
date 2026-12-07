'use client';

import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const variantStyles = {
  default: 'bg-card hover:bg-secondary/50',
  primary: 'gradient-hero text-primary-foreground',
  accent: 'gradient-accent text-accent-foreground',
};

const QuickActionCard = ({
  icon,
  title,
  description,
  onClick,
  variant = 'default',
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-4 rounded-xl shadow-card',
        'transition-all duration-200 active:scale-[0.98]',
        'text-left min-h-[72px]', // mobile balance
        variantStyles[variant]
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          'flex items-center justify-center w-11 h-11 rounded-xl shrink-0',
          variant === 'default' ? 'bg-primary/10' : 'bg-white/20'
        )}
      >
        {icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <h3
          className={cn(
            'font-semibold leading-tight',
            variant === 'primary' ? 'text-white' : 'text-base'
          )}
        >
          {title}
        </h3>

        <p
          className={cn(
            'text-xs mt-1 leading-snug',
            variant === 'default'
              ? 'text-muted-foreground'
              : 'opacity-80',
            variant === 'primary'
              ? 'text-white'
              : 'text-base'
          )}
        >
          {description}
        </p>
      </div>

      {/* Chevron */}
      <ChevronRight
        className={cn(
          'w-4 h-4 shrink-0',
          variant === 'default'
            ? 'text-muted-foreground/60'
            : 'opacity-70',
          variant === 'primary'
            ? 'text-white'
            : 'text-base'
        )}
      />
    </button>
  );
};

export default QuickActionCard;
