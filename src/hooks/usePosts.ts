import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';

export type FeedType = 'hot' | 'recent' | 'top';

interface UsePostsOptions {
  feedType?: FeedType;
  tag?: string;
  limit?: number;
}

export function usePosts(options: UsePostsOptions = {}) {
  const { nostr } = useNostr();
  const { feedType = 'recent', tag, limit = 50 } = options;

  return useQuery({
    queryKey: ['posts', feedType, tag, limit],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);

      // Build filter - kind 1 with 't' tag for "zn" or "zapnews" to identify posts
      // Or any kind 1 with root discussion intent
      const filter: Record<string, unknown> = {
        kinds: [1],
        limit,
      };

      // If filtering by tag
      if (tag) {
        filter['#t'] = [tag];
      }

      const events = await nostr.query([filter], { signal });

      // Filter to only include "root" posts (not replies)
      // A root post has no 'e' tags (not replying to anything)
      const rootPosts = events.filter((event: NostrEvent) => {
        const eTags = event.tags.filter(([name]) => name === 'e');
        return eTags.length === 0;
      });

      // Sort based on feed type
      switch (feedType) {
        case 'hot':
          // For now, sort by recency - could add engagement scoring later
          return rootPosts.sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
        case 'top':
          // Could sort by zap count when available
          return rootPosts.sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
        case 'recent':
        default:
          return rootPosts.sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
      }
    },
  });
}

export function usePost(noteId: string | undefined) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['post', noteId],
    queryFn: async (c) => {
      if (!noteId) return null;
      
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(5000)]);
      
      const [event] = await nostr.query([{ ids: [noteId], kinds: [1], limit: 1 }], { signal });
      
      return event || null;
    },
    enabled: !!noteId,
  });
}
