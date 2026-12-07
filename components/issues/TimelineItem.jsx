'use client';

import { statusLabels } from '@/types/issue';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const statusIconColors = {
  submitted: 'bg-muted text-muted-foreground',
  viewed: 'bg-primary/20 text-primary',
  in_progress: 'bg-warning/20 text-warning',
  resolved: 'bg-success/20 text-success',
};

const TimelineItem = ({ event, isLast }) => {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'w-3 h-3 rounded-full',
            statusIconColors[event.status]
          )}
        />
        {!isLast && (
          <div className="w-0.5 flex-1 bg-border mt-1" />
        )}
      </div>

      <div className="flex-1 pb-4">
        <div className="flex items-baseline justify-between">
          <h4 className="font-medium text-sm">
            {statusLabels[event.status]}
          </h4>
          <span className="text-[10px] text-muted-foreground">
            {format(event.timestamp, 'dd MMM, h:mm a')}
          </span>
        </div>

        <p className="text-xs text-muted-foreground mt-0.5">
          {event.message}
        </p>

        {event.departmentRemarks && (
          <div className="mt-2 p-2 bg-muted/50 rounded-lg">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                Remarks:{' '}
              </span>
              {event.departmentRemarks}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineItem;
