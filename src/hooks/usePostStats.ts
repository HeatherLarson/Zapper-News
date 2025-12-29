import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';
import { nip57 } from 'nostr-tools';

interface PostStats {
  commentCount: number;
  zapCount: number;
  totalSats: number;
}

export function usePostStats(eventId: string | undefined) {
  const { nostr } = useNostr();

  return useQuery<PostStats>({
    queryKey: ['post-stats', eventId],
    queryFn: async (c) => {
      if (!eventId) {
        return { commentCount: 0, zapCount: 0, totalSats: 0 };
      }

      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(5000)]);

      // Query for replies and zaps in a single query
      const events = await nostr.query([
        {
          kinds: [1, 9735], // Replies and zap receipts
          '#e': [eventId],
          limit: 500,
        },
      ], { signal });

      // Separate replies and zaps
      const replies = events.filter((e: NostrEvent) => e.kind === 1);
      const zaps = events.filter((e: NostrEvent) => e.kind === 9735);

      // Calculate total sats from zaps
      let totalSats = 0;
      for (const zap of zaps) {
        // Try to extract amount from bolt11
        const bolt11Tag = zap.tags.find(([name]: [string]) => name === 'bolt11')?.[1];
        if (bolt11Tag) {
          try {
            const sats = nip57.getSatoshisAmountFromBolt11(bolt11Tag);
            totalSats += sats;
          } catch {
            // Fallback to description parsing
            const descriptionTag = zap.tags.find(([name]: [string]) => name === 'description')?.[1];
            if (descriptionTag) {
              try {
                const zapRequest = JSON.parse(descriptionTag);
                const amountTag = zapRequest.tags?.find(([name]: [string]) => name === 'amount')?.[1];
                if (amountTag) {
                  totalSats += Math.floor(parseInt(amountTag) / 1000);
                }
              } catch {
                // Ignore parsing errors
              }
            }
          }
        }
      }

      return {
        commentCount: replies.length,
        zapCount: zaps.length,
        totalSats,
      };
    },
    enabled: !!eventId,
    staleTime: 30000,
  });
}

// Batch fetch stats for multiple posts
export function useBatchPostStats(eventIds: string[]) {
  const { nostr } = useNostr();

  return useQuery<Map<string, PostStats>>({
    queryKey: ['batch-post-stats', ...eventIds.slice(0, 50)],
    queryFn: async (c) => {
      if (eventIds.length === 0) {
        return new Map();
      }

      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);

      // Query for all replies and zaps for all posts
      const events = await nostr.query([
        {
          kinds: [1, 9735],
          '#e': eventIds,
          limit: 1000,
        },
      ], { signal });

      // Group by event ID
      const statsMap = new Map<string, PostStats>();
      
      // Initialize all posts with zero stats
      for (const id of eventIds) {
        statsMap.set(id, { commentCount: 0, zapCount: 0, totalSats: 0 });
      }

      // Count replies and zaps for each post
      for (const event of events) {
        const referencedIds = event.tags
          .filter(([name]: [string]) => name === 'e')
          .map(([, id]: [string, string]) => id);

        for (const refId of referencedIds) {
          const stats = statsMap.get(refId);
          if (!stats) continue;

          if (event.kind === 1) {
            stats.commentCount++;
          } else if (event.kind === 9735) {
            stats.zapCount++;
            
            // Extract sats from zap
            const bolt11Tag = event.tags.find(([name]: [string]) => name === 'bolt11')?.[1];
            if (bolt11Tag) {
              try {
                const sats = nip57.getSatoshisAmountFromBolt11(bolt11Tag);
                stats.totalSats += sats;
              } catch {
                // Ignore
              }
            }
          }
        }
      }

      return statsMap;
    },
    enabled: eventIds.length > 0,
    staleTime: 30000,
  });
}
