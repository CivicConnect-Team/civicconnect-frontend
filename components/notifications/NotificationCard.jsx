'use client';

import { statusLabels } from '@/types/issue';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { CheckCircle, Eye, Clock, FileCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const statusIcons = {
  submitted: FileCheck,
  viewed: Eye,
  in_progress: Clock,
  resolved: CheckCircle,
};

const statusIconColors = {
  submitted: 'bg-muted text-muted-foreground',
  viewed: 'bg-primary/10 text-primary',
  in_progress: 'bg-warning/10 text-warning',
  resolved: 'bg-success/10 text-success',
};

const NotificationCard = ({ notification }) => {
  const router = useRouter();
  const Icon = statusIcons[notification.status];

  return (
    <button
      onClick={() => router.push(`/issue/${notification.issueId}`)}
      className={cn(
        'w-full flex gap-3 p-3 rounded-xl transition-all duration-200 text-left',
        notification.read
          ? 'bg-card'
          : 'bg-primary/5 border border-primary/10'
      )}
    >
      <div
        className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
          statusIconColors[notification.status]
        )}
      >
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4
            className={cn(
              'font-semibold text-sm',
              !notification.read && 'text-primary'
            )}
          >
            {notification.title}
          </h4>

          {!notification.read && (
            <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
          {notification.message}
        </p>

        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[10px] text-muted-foreground">
            {format(notification.timestamp, 'dd MMM, h:mm a')}
          </span>
          <span className="text-[10px] text-muted-foreground">•</span>
          <span className="text-[10px] font-medium text-muted-foreground">
            {notification.issueId}
          </span>
        </div>
      </div>
    </button>
  );
};

export default NotificationCard;
