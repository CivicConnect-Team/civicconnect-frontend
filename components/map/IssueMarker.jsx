'use client';

import {
  issueTypeIcons,
  issueTypeLabels,
  statusLabels,
  priorityColors,
} from '@/types/issue';
import { useRouter } from 'next/navigation';
import { Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const priorityMarkerColors = {
  low: 'bg-muted border-muted-foreground',
  medium: 'bg-primary border-primary',
  high: 'bg-warning border-warning',
  critical: 'bg-critical border-critical animate-pulse',
};

const IssueMarker = ({ issue, isSelected = false, onClick }) => {
  const router = useRouter();

  return (
    <div className="relative">
      <button
        onClick={onClick}
        className={cn(
          'w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-lg transition-transform',
          priorityMarkerColors[issue.priority],
          isSelected && 'scale-125 z-10'
        )}
      >
        <span className="text-lg">
          {issueTypeIcons[issue.type]}
        </span>
      </button>

      {isSelected && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-card rounded-xl shadow-elevated p-3 animate-scale-in">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rotate-45 w-3 h-3 bg-card" />

          <div className="relative">
            <div className="flex gap-2">
              <img
                src={issue.images[0]}
                alt=""
                className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
              />

              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm">
                  {issueTypeLabels[issue.type]}
                </h4>

                <span
                  className={cn(
                    'inline-block px-1.5 py-0.5 rounded text-[10px] font-medium mt-1',
                    priorityColors[issue.priority]
                  )}
                >
                  {statusLabels[issue.status]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 mt-2 text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span className="text-[10px]">
                {formatDistanceToNow(issue.createdAt, {
                  addSuffix: true,
                })}
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/issue/${issue.id}`);
              }}
              className="w-full mt-2 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              View Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssueMarker;
