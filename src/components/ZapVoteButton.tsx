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

  // Simple upvote arrow matching Stacker News style
  const UpvoteArrow = ({ active }: { active: boolean }) => (
    <svg
      viewBox="0 0 24 24"
      className={cn(
        "w-[18px] h-[18px] transition-colors",
        active ? "text-[#f7931a]" : "text-[#a5a5a5]"
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5L5 15h14L12 5z" fill={active ? "currentColor" : "none"} />
    </svg>
  );

  if (!user) {
    return (
      <div className={cn("flex-shrink-0 pt-0.5", className)}>
        <UpvoteArrow active={false} />
      </div>
    );
  }

  return (
    <ZapDialog target={event}>
      <button
        className={cn(
          "flex-shrink-0 pt-0.5 cursor-pointer transition-transform hover:scale-110",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <UpvoteArrow active={filled || isHovered} />
      </button>
    </ZapDialog>
  );
}
