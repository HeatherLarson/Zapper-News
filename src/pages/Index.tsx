import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { ChevronDown } from 'lucide-react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { usePosts, type FeedType } from '@/hooks/usePosts';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const Index = () => {
  const [feedType, setFeedType] = useState<FeedType>('hot');
  const [territory, setTerritory] = useState<string>('home');
  const { user } = useCurrentUser();

  const { data: posts, isLoading } = usePosts({ feedType });
  const eventIds = posts?.map((p) => p.id) || [];
  const { data: statsMap } = useBatchPostStats(eventIds);

  useSeoMeta({
    title: 'Zap News - Bitcoin-Powered Social News',
    description: 'A social news platform where the best content rises through Lightning zaps. Powered by Nostr.',
  });

  const territories = [
    { id: 'home', label: 'home' },
    { id: 'bitcoin', label: 'bitcoin' },
    { id: 'nostr', label: 'nostr' },
    { id: 'tech', label: 'tech' },
    { id: 'meta', label: 'meta' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-3">
        {/* Navigation bar */}
        <div className="flex items-center justify-between gap-4 mb-3 pb-2 border-b border-border">
          <div className="flex items-center gap-6">
            {/* Territory selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-foreground/80 transition-colors">
                  {territory}
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {territories.map((t) => (
                  <DropdownMenuItem
                    key={t.id}
                    onClick={() => setTerritory(t.id)}
                    className={cn(territory === t.id && 'bg-muted')}
                  >
                    {t.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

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

          {/* Post button */}
          <Link to={user ? '/post' : '/login'}>
            <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold px-5 h-8 rounded-md text-sm">
              post
            </Button>
          </Link>
        </div>

        {/* Posts list */}
        <div>
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="flex items-start gap-2 py-2.5">
                <Skeleton className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))
          ) : posts && posts.length > 0 ? (
            posts.map((post) => {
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
              <p className="text-muted-foreground mb-4">No posts yet</p>
              <Link to={user ? '/post' : '/login'}>
                <Button className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold">
                  {user ? 'Be the first to post' : 'Log in to post'}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 text-center text-xs text-muted-foreground">
        <p>
          <a
            href="https://shakespeare.diy"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Vibed with Shakespeare
          </a>
          {' · '}
          <a
            href="https://soapbox.pub/mkstack"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Vibed with MKStack
          </a>
        </p>
      </footer>
    </div>
  );
};

export default Index;
