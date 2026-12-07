'use client';

import { Check, Circle } from 'lucide-react';
import { statusLabels } from '@/types/issue';
import { cn } from '@/lib/utils';

const statusOrder = ['submitted', 'viewed', 'in_progress', 'resolved'];

const StatusTracker = ({ currentStatus }) => {
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="flex items-center justify-between relative">
      {/* Progress line */}
      <div className="absolute top-4 left-4 right-4 h-0.5 bg-muted" />
      <div
        className="absolute top-4 left-4 h-0.5 bg-success transition-all duration-500"
        style={{
          width: `${
            (currentIndex / (statusOrder.length - 1)) * 100
          }%`,
        }}
      />

      {statusOrder.map((status, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = status === currentStatus;

        return (
          <div key={status} className="flex flex-col items-center z-10">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300',
                isCompleted
                  ? 'bg-success text-success-foreground'
                  : 'bg-muted text-muted-foreground',
                isCurrent && 'ring-4 ring-success/20'
              )}
            >
              {isCompleted ? (
                <Check className="w-4 h-4" />
              ) : (
                <Circle className="w-4 h-4" />
              )}
            </div>

            <span
              className={cn(
                'text-[10px] mt-2 text-center max-w-16',
                isCompleted
                  ? 'text-foreground font-medium'
                  : 'text-muted-foreground'
              )}
            >
              {statusLabels[status]}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default StatusTracker;
