import { Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import type { NostrEvent } from '@nostrify/nostrify';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { timeAgo, formatNumber } from '@/lib/timeAgo';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal } from 'lucide-react';
import { ZapVoteButton } from './ZapVoteButton';

interface PostItemProps {
  event: NostrEvent;
  commentCount?: number;
  zapCount?: number;
  showBoost?: boolean;
  boostAmount?: number;
}

export function PostItem({ 
  event, 
  commentCount = 0, 
  zapCount = 0,
  boostAmount,
}: PostItemProps) {
  const author = useAuthor(event.pubkey);
  
  // Parse the event content - first line is title, or use content if no newline
  const lines = event.content.split('\n');
  const title = lines[0] || 'Untitled';
  
  // Get external link if present
  const urlTag = event.tags.find(([name]) => name === 'r');
  const externalUrl = urlTag?.[1];
  
  // Get topic/category tags
  const topicTags = event.tags
    .filter(([name]) => name === 't')
    .map(([, value]) => value)
    .filter(t => t !== 'zapnews') // Filter out the discovery tag
    .slice(0, 2);

  const displayName = author.data?.metadata?.name || genUserName(event.pubkey);
  const noteId = nip19.noteEncode(event.id);
  const npub = nip19.npubEncode(event.pubkey);

  // Extract domain from URL for display
  const getDomain = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  };

  return (
    <div className="flex items-start gap-2 py-2.5 group">
      {/* Zap/Vote button */}
      <ZapVoteButton event={event} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title row */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <Link 
            to={`/${noteId}`}
            className="text-foreground hover:text-foreground/80 font-medium leading-snug"
          >
            {title}
          </Link>
          
          {externalUrl && (
            <a 
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3b82f6] hover:underline text-sm shrink-0"
            >
              {getDomain(externalUrl)}
            </a>
          )}
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-1 text-[13px] text-[#8b8b8b] mt-0.5 flex-wrap">
          <span>{formatNumber(zapCount)} sats</span>
          <span>\</span>
          <span>{commentCount} comment{commentCount !== 1 ? 's' : ''}</span>
          <span>\</span>
          <Link 
            to={`/${npub}`}
            className="text-[#3b82f6] hover:underline"
          >
            @{displayName}
          </Link>
          
          {/* User badges/icons */}
          <span className="opacity-60">🤠⚡🏹</span>
          
          <span>{timeAgo(event.created_at)}</span>
          
          {/* Boost amount if present */}
          {boostAmount && boostAmount > 0 && (
            <>
              <span>\</span>
              <span>{formatNumber(boostAmount)} boost</span>
            </>
          )}
          
          {/* Topic tags */}
          {topicTags.map((tag) => (
            <Link key={tag} to={`/t/${tag}`}>
              <Badge 
                variant="outline" 
                className="ml-1 text-[11px] px-1.5 py-0 h-[18px] font-normal border-border text-muted-foreground hover:bg-muted"
              >
                {tag}
              </Badge>
            </Link>
          ))}
          
          {/* More options */}
          <button className="ml-1 text-muted-foreground/40 hover:text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
