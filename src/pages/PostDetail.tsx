import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { useSeoMeta } from '@unhead/react';
import type { NostrEvent } from '@nostrify/nostrify';
import { Header } from '@/components/Header';
import { ZapVoteButton } from '@/components/ZapVoteButton';
import { NoteContent } from '@/components/NoteContent';
import { usePost } from '@/hooks/usePosts';
import { usePostStats } from '@/hooks/usePostStats';
import { useAuthor } from '@/hooks/useAuthor';
import { useComments } from '@/hooks/useComments';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { usePostComment } from '@/hooks/usePostComment';
import { genUserName } from '@/lib/genUserName';
import { timeAgo, formatNumber } from '@/lib/timeAgo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { MoreHorizontal, List, Share2, Paperclip, UserCircle2 } from 'lucide-react';
import { LoginArea } from '@/components/auth/LoginArea';

export default function PostDetail() {
  const { nip19Id } = useParams<{ nip19Id: string }>();
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const { user } = useCurrentUser();
  const { mutate: postComment, isPending: isPostingComment } = usePostComment();

  // Decode nip19Id to get event ID
  const eventId = useMemo(() => {
    if (!nip19Id) return undefined;
    try {
      const decoded = nip19.decode(nip19Id);
      if (decoded.type === 'note') {
        return decoded.data;
      }
      if (decoded.type === 'nevent') {
        return decoded.data.id;
      }
    } catch {
      // Might be raw hex ID
      if (/^[a-f0-9]{64}$/i.test(nip19Id)) {
        return nip19Id;
      }
    }
    return undefined;
  }, [nip19Id]);

  const { data: post, isLoading: postLoading } = usePost(eventId);
  const { data: stats } = usePostStats(eventId);
  const author = useAuthor(post?.pubkey);
  const { data: commentsData, isLoading: commentsLoading } = useComments(
    post ? post : new URL('about:blank'),
    100
  );

  const comments = commentsData?.topLevelComments || [];

  // Parse post content
  const title = useMemo(() => {
    if (!post) return '';
    const lines = post.content.split('\n');
    return lines[0] || 'Untitled';
  }, [post]);

  const body = useMemo(() => {
    if (!post) return '';
    const lines = post.content.split('\n');
    return lines.slice(1).join('\n').trim();
  }, [post]);

  // Get topic tags
  const topicTags = useMemo(() => {
    if (!post) return [];
    return post.tags
      .filter(([name]) => name === 't')
      .map(([, value]) => value)
      .slice(0, 3);
  }, [post]);

  const displayName = author.data?.metadata?.name || (post ? genUserName(post.pubkey) : '');
  const npub = post ? nip19.npubEncode(post.pubkey) : '';

  useSeoMeta({
    title: post ? `${title} - Zap News` : 'Post - Zap News',
    description: body?.slice(0, 160) || 'A post on Zap News',
  });

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !post || !user) return;

    postComment(
      { content: commentText.trim(), root: post },
      {
        onSuccess: () => {
          setCommentText('');
        },
      }
    );
  };

  if (postLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header showBack />
        <main className="max-w-4xl mx-auto px-4 py-4">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Skeleton className="w-5 h-5" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-32 w-full" />
          </div>
        </main>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Header showBack />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Post not found</h1>
          <p className="text-muted-foreground">This post may have been deleted or doesn't exist.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-4xl mx-auto px-4 py-4">
        {/* Post header */}
        <div className="flex items-start gap-3">
          <ZapVoteButton event={post} />

          <div className="flex-1 min-w-0">
            {/* Title */}
            <h1 className="text-lg font-medium text-foreground leading-tight">
              {title}
            </h1>

            {/* Meta row */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1 flex-wrap">
              <span>{formatNumber(stats?.totalSats || 0)} sats</span>
              <span className="mx-0.5">\</span>
              <span>{stats?.commentCount || 0} comment{(stats?.commentCount || 0) !== 1 ? 's' : ''}</span>
              <span className="mx-0.5">\</span>
              <Link
                to={`/${npub}`}
                className="text-[#3b82f6] hover:underline"
              >
                @{displayName}
              </Link>
              <span className="text-muted-foreground/60">🤠⚡️🏹</span>
              <span>{timeAgo(post.created_at)}</span>

              {topicTags.map((tag) => (
                <Link key={tag} to={`/t/${tag}`}>
                  <Badge
                    variant="secondary"
                    className="ml-1 text-[10px] px-1.5 py-0 h-4 font-normal hover:bg-secondary/80"
                  >
                    {tag}
                  </Badge>
                </Link>
              ))}

              <button className="ml-1 text-muted-foreground/50 hover:text-muted-foreground">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <button className="p-2 hover:bg-muted rounded-md">
              <List className="h-5 w-5" />
            </button>
            <button className="p-2 hover:bg-muted rounded-md">
              <Share2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Post body */}
        {body && (
          <div className="mt-6 prose prose-sm dark:prose-invert max-w-none">
            <NoteContent event={{ ...post, content: body }} />
          </div>
        )}

        {/* Comment form */}
        <div className="mt-8 border border-border rounded-lg overflow-hidden">
          {user ? (
            <form onSubmit={handleSubmitComment}>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'write' | 'preview')}>
                <div className="flex items-center justify-between px-3 border-b border-border">
                  <TabsList className="bg-transparent h-10 p-0 gap-4">
                    <TabsTrigger
                      value="write"
                      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 data-[state=active]:border-foreground border-transparent rounded-none px-0 font-medium"
                    >
                      write
                    </TabsTrigger>
                    <TabsTrigger
                      value="preview"
                      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none border-b-2 data-[state=active]:border-foreground border-transparent rounded-none px-0 font-medium"
                    >
                      preview
                    </TabsTrigger>
                  </TabsList>
                  <button type="button" className="text-muted-foreground hover:text-foreground">
                    <Paperclip className="h-4 w-4" />
                  </button>
                </div>

                <TabsContent value="write" className="m-0">
                  <Textarea
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="fractions of a penny for your thoughts?"
                    className="min-h-[120px] border-0 rounded-none focus-visible:ring-0 resize-y"
                    disabled={isPostingComment}
                  />
                </TabsContent>

                <TabsContent value="preview" className="m-0 p-4 min-h-[120px]">
                  {commentText ? (
                    <div className="prose prose-sm dark:prose-invert">
                      {commentText}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm italic">Nothing to preview</p>
                  )}
                </TabsContent>
              </Tabs>

              <div className="flex items-center justify-center gap-2 p-3 border-t border-border">
                <Button
                  type="submit"
                  disabled={!commentText.trim() || isPostingComment}
                  className="bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-6"
                >
                  {isPostingComment ? 'posting...' : 'reply'} 10 sats
                </Button>
                <button type="button" className="text-muted-foreground">
                  <UserCircle2 className="h-5 w-5" />
                </button>
              </div>
            </form>
          ) : (
            <div className="p-6 text-center">
              <p className="text-muted-foreground mb-4">Log in to reply</p>
              <LoginArea />
            </div>
          )}
        </div>

        {/* Comments */}
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">
            {stats?.commentCount || 0} Comments
          </h2>

          {commentsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <Skeleton className="h-16 w-full" />
                </div>
              ))}
            </div>
          ) : comments.length > 0 ? (
            <div className="space-y-4">
              {comments.map((comment: NostrEvent) => (
                <CommentItem key={comment.id} comment={comment} root={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No comments yet. Be the first to reply!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Comment component
function CommentItem({ comment, root }: { comment: NostrEvent; root: NostrEvent }) {
  const author = useAuthor(comment.pubkey);
  const displayName = author.data?.metadata?.name || genUserName(comment.pubkey);
  const npub = nip19.npubEncode(comment.pubkey);
  const { data: stats } = usePostStats(comment.id);

  return (
    <div className="border border-border rounded-lg">
      {/* Comment header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/30">
        <ZapVoteButton event={comment} className="p-0" />
        <Link to={`/${npub}`} className="text-[#3b82f6] hover:underline text-sm font-medium">
          @{displayName}
        </Link>
        <span className="text-muted-foreground/60 text-xs">🤠⚡️</span>
        <span className="text-xs text-muted-foreground">{timeAgo(comment.created_at)}</span>
        {stats && stats.totalSats > 0 && (
          <span className="text-xs text-muted-foreground ml-auto">
            {formatNumber(stats.totalSats)} sats
          </span>
        )}
      </div>

      {/* Comment body */}
      <div className="p-4 prose prose-sm dark:prose-invert max-w-none">
        <NoteContent event={comment} />
      </div>

      {/* Comment footer */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-border">
        <button className="text-xs text-muted-foreground hover:text-foreground">
          reply
        </button>
        <button className="text-xs text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
