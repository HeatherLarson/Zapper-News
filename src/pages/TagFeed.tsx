import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { FeedTabs } from '@/components/FeedTabs';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';
import { type FeedType } from '@/hooks/usePosts';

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

      <main className="max-w-4xl mx-auto px-4 py-4">
        {/* Tag header */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="text-base px-3 py-1">
              #{tag}
            </Badge>
            <FeedTabs active={feedType} onChange={setFeedType} />
          </div>

          {user && (
            <Link to={`/post?tag=${tag}`}>
              <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold px-6 h-9">
                post
              </Button>
            </Link>
          )}
        </div>

        {/* Posts list */}
        <div className="divide-y divide-border">
          {isLoading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 py-3">
                <Skeleton className="w-5 h-5 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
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
            <div className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No posts with #{tag} yet</p>
              {user ? (
                <Link to={`/post?tag=${tag}`}>
                  <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold">
                    Be the first to post
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button variant="outline">
                    Log in to post
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
