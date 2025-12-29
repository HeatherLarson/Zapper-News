import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';
import { type FeedType } from '@/hooks/usePosts';
import { cn } from '@/lib/utils';

export default function TagFeed() {
  const { tag } = useParams<{ tag: string }>();
  const [feedType, setFeedType] = useState<FeedType>('hot');
  const { user } = useCurrentUser();
  const { nostr } = useNostr();

  useSeoMeta({
    title: tag ? `#${tag} - Zap News` : 'Tags - Zap News',
    description: tag ? `Posts tagged with #${tag} on Zap News` : 'Browse topics on Zap News',
  });

  // Fetch posts with this tag
  const { data: posts, isLoading } = useQuery({
    queryKey: ['tag-posts', tag, feedType],
    queryFn: async (c) => {
      if (!tag) return [];

      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);

      const events = await nostr.query([{
        kinds: [1],
        '#t': [tag.toLowerCase()],
        limit: 50,
      }], { signal });

      // Filter to root posts only
      const rootPosts = events.filter((e: NostrEvent) => {
        const eTags = e.tags.filter(([name]) => name === 'e');
        return eTags.length === 0;
      });

      return rootPosts.sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
    },
    enabled: !!tag,
  });

  const eventIds = posts?.map((p: NostrEvent) => p.id) || [];
  const { data: statsMap } = useBatchPostStats(eventIds);

  if (!tag) {
    return (
      <div className="min-h-screen bg-background">
        <Header showBack />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Browse Topics</h1>
          <div className="flex flex-wrap justify-center gap-2">
            {['bitcoin', 'nostr', 'tech', 'news', 'meta'].map((t) => (
              <Link key={t} to={`/t/${t}`}>
                <Badge variant="secondary" className="text-sm px-3 py-1 cursor-pointer hover:bg-secondary/80">
                  #{t}
                </Badge>
              </Link>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-4xl mx-auto px-4 py-3">
        {/* Tag header */}
        <div className="flex items-center justify-between gap-4 mb-3 pb-2 border-b border-border">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-sm px-2 py-0.5 font-normal">
              #{tag}
            </Badge>

            {/* Feed tabs */}
            <div className="flex items-center gap-4">
              {(['hot', 'recent', 'top'] as FeedType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setFeedType(type)}
                  className={cn(
                    'text-sm transition-colors',
                    feedType === type
                      ? 'text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Link to={user ? `/post?tag=${tag}` : '/login'}>
            <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold px-5 h-8 text-sm">
              post
            </Button>
          </Link>
        </div>

        {/* Posts list */}
        <div>
          {isLoading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-start gap-2 py-2.5">
                <Skeleton className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))
          ) : posts && posts.length > 0 ? (
            posts.map((post: NostrEvent) => {
              const stats = statsMap?.get(post.id);
              return (
                <PostItem
                  key={post.id}
                  event={post}
                  commentCount={stats?.commentCount || 0}
                  zapCount={stats?.totalSats || 0}
                />
              );
            })
          ) : (
            <div className="py-16 text-center">
              <p className="text-muted-foreground mb-4">No posts with #{tag} yet</p>
              <Link to={user ? `/post?tag=${tag}` : '/login'}>
                <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold">
                  {user ? 'Be the first to post' : 'Log in to post'}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
