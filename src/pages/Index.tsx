import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { PostItem } from '@/components/PostItem';
import { FeedTabs } from '@/components/FeedTabs';
import { usePosts, type FeedType } from '@/hooks/usePosts';
import { useBatchPostStats } from '@/hooks/usePostStats';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Index = () => {
  const [feedType, setFeedType] = useState<FeedType>('hot');
  const [territory] = useState<string>('home');
  const { user } = useCurrentUser();
  
  const { data: posts, isLoading } = usePosts({ feedType });
  const eventIds = posts?.map((p) => p.id) || [];
  const { data: statsMap } = useBatchPostStats(eventIds);

  useSeoMeta({
    title: 'Zap News - Bitcoin-Powered Social News',
    description: 'A social news platform where the best content rises through Lightning zaps. Powered by Nostr.',
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-4">
        {/* Navigation bar */}
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            {/* Territory selector */}
            <Select value={territory}>
              <SelectTrigger className="w-32 h-8 text-sm">
                <SelectValue placeholder="home" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="home">home</SelectItem>
                <SelectItem value="bitcoin">bitcoin</SelectItem>
                <SelectItem value="nostr">nostr</SelectItem>
                <SelectItem value="tech">tech</SelectItem>
                <SelectItem value="meta">meta</SelectItem>
              </SelectContent>
            </Select>

            {/* Feed tabs */}
            <FeedTabs active={feedType} onChange={setFeedType} />
          </div>

          {/* Post button */}
          {user && (
            <Link to="/post">
              <Button 
                className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold px-6 h-9 rounded-md"
              >
                post
              </Button>
            </Link>
          )}
        </div>

        {/* Posts list */}
        <div className="divide-y divide-border">
          {isLoading ? (
            // Loading skeletons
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
            <div className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No posts yet</p>
              {user ? (
                <Link to="/post">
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

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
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
