'use client';

import { statusColors, statusLabels } from '@/types/issue';
import { cn } from '@/lib/utils';

const sizeStyles = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

const StatusBadge = ({ status, size = 'md' }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        statusColors[status],
        sizeStyles[size]
      )}
    >
      {statusLabels[status]}
    </span>
  );
};

export default StatusBadge;
