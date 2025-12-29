import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';
import { Search as SearchIcon } from 'lucide-react';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const { nostr } = useNostr();

  const searchQuery = searchParams.get('q') || '';

  useSeoMeta({
    title: searchQuery ? `Search: ${searchQuery} - Zap News` : 'Search - Zap News',
    description: 'Search posts on Zap News',
  });

  // Search posts - using NIP-50 search or fallback to local filtering
  const { data: posts, isLoading } = useQuery({
    queryKey: ['search', searchQuery],
    queryFn: async (c) => {
      if (!searchQuery) return [];
      
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(10000)]);
      
      // Try NIP-50 search first
      try {
        const events = await nostr.query([{
          kinds: [1],
          search: searchQuery,
          limit: 50,
        }], { signal });

        // Filter to root posts
        return events.filter((e: NostrEvent) => {
          const eTags = e.tags.filter(([name]) => name === 'e');
          return eTags.length === 0;
        }).sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at);
      } catch {
        // Fallback: fetch recent posts and filter locally
        const events = await nostr.query([{
          kinds: [1],
          limit: 200,
        }], { signal });

        const searchLower = searchQuery.toLowerCase();
        return events.filter((e: NostrEvent) => {
          const eTags = e.tags.filter(([name]) => name === 'e');
          if (eTags.length > 0) return false;
          return e.content.toLowerCase().includes(searchLower);
        }).sort((a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at).slice(0, 50);
      }
    },
    enabled: !!searchQuery,
  });

  const eventIds = posts?.map((p: NostrEvent) => p.id) || [];
  const { data: statsMap } = useBatchPostStats(eventIds);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Search form */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              className="pl-9 h-11"
            />
          </div>
          <Button type="submit" className="h-11 px-6">
            Search
          </Button>
        </form>

        {/* Results */}
        {searchQuery ? (
          <>
            <h2 className="text-sm text-muted-foreground mb-4">
              {isLoading ? 'Searching...' : `Results for "${searchQuery}"`}
            </h2>

            {isLoading ? (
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
                <p>No results found for "{searchQuery}"</p>
                <p className="text-sm mt-2">Try different keywords</p>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center text-muted-foreground">
            <SearchIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>Enter a search term to find posts</p>
          </div>
        )}
      </main>
    </div>
  );
}
