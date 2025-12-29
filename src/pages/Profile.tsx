import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { useAuthor } from '@/hooks/useAuthor';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { genUserName } from '@/lib/genUserName';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { NostrEvent } from '@nostrify/nostrify';
import { Zap, ExternalLink, Edit } from 'lucide-react';

export default function Profile() {
  const { nip19Id } = useParams<{ nip19Id: string }>();
  const { user } = useCurrentUser();
  const { nostr } = useNostr();

  // Decode nip19Id to get pubkey
  const pubkey = useMemo(() => {
    if (!nip19Id) return undefined;
    try {
      const decoded = nip19.decode(nip19Id);
      if (decoded.type === 'npub') {
        return decoded.data;
      }
      if (decoded.type === 'nprofile') {
        return decoded.data.pubkey;
      }
    } catch {
      // Might be raw hex
      if (/^[a-f0-9]{64}$/i.test(nip19Id)) {
        return nip19Id;
      }
    }
    return undefined;
  }, [nip19Id]);

  const { data: authorData, isLoading: authorLoading } = useAuthor(pubkey);
  const metadata = authorData?.metadata;

  // Fetch user's posts
  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: ['user-posts', pubkey],
    queryFn: async (c) => {
      if (!pubkey) return [];
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);
      const events = await nostr.query([{
        kinds: [1],
        authors: [pubkey],
        limit: 50,
      }], { signal });

      // Filter to root posts only
      return events.filter((e: NostrEvent) => {
        const eTags = e.tags.filter(([name]) => name === 'e');
        return eTags.length === 0;
      }).sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
    },
    enabled: !!pubkey,
  });

  const eventIds = posts?.map((p: NostrEvent) => p.id) || [];
  const { data: statsMap } = useBatchPostStats(eventIds);

  const displayName = metadata?.name || (pubkey ? genUserName(pubkey) : 'Unknown');
  const isOwnProfile = user?.pubkey === pubkey;

  useSeoMeta({
    title: `@${displayName} - Zap News`,
    description: metadata?.about || `Profile of ${displayName} on Zap News`,
  });

  if (authorLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header showBack />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <div className="space-y-4">
            <Skeleton className="h-20 w-20 rounded-full" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </main>
      </div>
    );
  }

  if (!pubkey) {
    return (
      <div className="min-h-screen bg-background">
        <Header showBack />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">User not found</h1>
          <p className="text-muted-foreground">Invalid user identifier.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile header */}
        <div className="flex items-start gap-4 mb-6">
          <Avatar className="h-20 w-20 border-2 border-border">
            <AvatarImage src={metadata?.picture} alt={displayName} />
            <AvatarFallback className="text-2xl">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-foreground">
                @{displayName}
              </h1>
              {isOwnProfile && (
                <Link to="/settings/profile">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Edit className="h-4 w-4" />
                    Edit
                  </Button>
                </Link>
              )}
            </div>

            {metadata?.nip05 && (
              <p className="text-sm text-muted-foreground mb-2">
                ✓ {metadata.nip05}
              </p>
            )}

            {metadata?.about && (
              <p className="text-sm text-foreground mb-3 whitespace-pre-wrap">
                {metadata.about}
              </p>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {metadata?.lud16 && (
                <span className="flex items-center gap-1">
                  <Zap className="h-4 w-4 text-[#f7931a]" />
                  {metadata.lud16}
                </span>
              )}
              {metadata?.website && (
                <a
                  href={metadata.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-foreground"
                >
                  <ExternalLink className="h-4 w-4" />
                  {new URL(metadata.website).hostname}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-6">
            <TabsTrigger
              value="posts"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 data-[state=active]:border-foreground border-transparent rounded-none px-0 pb-2 font-medium"
            >
              Posts
            </TabsTrigger>
            <TabsTrigger
              value="comments"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 data-[state=active]:border-foreground border-transparent rounded-none px-0 pb-2 font-medium"
            >
              Comments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="mt-4">
            {postsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3 py-3">
                    <Skeleton className="w-5 h-5" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="divide-y divide-border">
                {posts.map((post: NostrEvent) => {
                  const stats = statsMap?.get(post.id);
                  return (
                    <PostItem
                      key={post.id}
                      event={post}
                      commentCount={stats?.commentCount || 0}
                      zapCount={stats?.totalSats || 0}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-muted-foreground">
                <p>No posts yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="comments" className="mt-4">
            <div className="py-12 text-center text-muted-foreground">
              <p>Comments coming soon</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
