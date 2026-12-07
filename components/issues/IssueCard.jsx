'use client';

import { ChevronRight, Clock, MapPin } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  issueTypeLabels,
  issueTypeIcons,
  statusColors,
  statusLabels,
} from '@/types/issue';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const IssueCard = ({ issue }) => {
  const router = useRouter();

  // Handle field mismatches between legacy mock data and real backend data
  const category = issue.category || issue.type;
  const imageUrls = issue.imageUrls || issue.images || [];
  const locationAddress = issue.address || issue.location?.address || "Unknown Location";
  const status = issue.status;

  return (
    <button
      onClick={() => router.push(`/issue/${issue.id}`)}
      className="w-full flex gap-3 p-3 bg-card rounded-xl shadow-card transition-all duration-200 hover:shadow-soft active:scale-[0.98] text-left"
    >
      <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0 flex items-center justify-center">
        {imageUrls && imageUrls.length > 0 ? (
          <img
            src={imageUrls[0]}
            alt={issueTypeLabels[category] || category}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-[10px] text-muted-foreground text-center px-1">No Image</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-base">
              {issueTypeIcons[category]}
            </span>
            <h3 className="font-semibold text-sm truncate">
              {issueTypeLabels[category] || category}
            </h3>
          </div>

          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap',
              statusColors[status] || 'bg-gray-100 text-gray-800'
            )}
          >
            {statusLabels[status] || status}
          </span>
        </div>

        <div className="flex items-center gap-1 mt-1 text-muted-foreground">
          <MapPin className="w-3 h-3" />
          <p className="text-xs truncate">
            {locationAddress}
          </p>
        </div>

        <div className="flex items-center gap-1 mt-1 text-muted-foreground">
          <Clock className="w-3 h-3" />
          <p className="text-xs">
            {issue.createdAt ? formatDistanceToNow(new Date(issue.createdAt), {
              addSuffix: true,
            }) : 'Just now'}
          </p>
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-muted-foreground self-center flex-shrink-0" />
    </button>
  );
};

export default IssueCard;
