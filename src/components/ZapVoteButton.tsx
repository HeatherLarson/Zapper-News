import { useState } from 'react';
import type { NostrEvent } from '@nostrify/nostrify';
import { ZapDialog } from '@/components/ZapDialog';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { cn } from '@/lib/utils';

interface ZapVoteButtonProps {
  event: NostrEvent;
  filled?: boolean;
  className?: string;
}

export function ZapVoteButton({ event, filled = false, className }: ZapVoteButtonProps) {
  const { user } = useCurrentUser();
  const [isHovered, setIsHovered] = useState(false);

  const UpvoteIcon = ({ filled, className }: { filled: boolean; className?: string }) => (
    <svg 
      viewBox="0 0 24 24" 
      className={cn("w-5 h-5", className)}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 4L20 14H4L12 4Z" />
    </svg>
  );

  if (!user) {
    return (
      <button 
        className={cn(
          "flex-shrink-0 p-1 text-muted-foreground/50 cursor-default",
          className
        )}
        disabled
      >
        <UpvoteIcon filled={false} />
      </button>
    );
  }

  return (
    <ZapDialog target={event}>
      <button
        className={cn(
          "flex-shrink-0 p-1 transition-colors cursor-pointer",
          filled || isHovered
            ? "text-[#f7931a]" 
            : "text-muted-foreground/50 hover:text-[#f7931a]",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <UpvoteIcon filled={filled || isHovered} />
      </button>
    </ZapDialog>
  );
}
