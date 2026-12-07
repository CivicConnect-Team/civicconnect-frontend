'use client';

import { cn } from '@/lib/utils';

const variantStyles = {
  default: 'bg-muted/50 text-foreground',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  primary: 'bg-primary/10 text-primary',
};

const StatCard = ({ icon, value, label, variant = 'default' }) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center p-4 rounded-xl transition-all duration-200',
        variantStyles[variant]
      )}
    >
      <div className="mb-2">{icon}</div>
      <span className="text-2xl font-bold">{value}</span>
      <span className="text-xs text-center mt-1 opacity-80">
        {label}
      </span>
    </div>
  );
};

export default StatCard;
