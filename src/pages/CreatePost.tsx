import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useNostrPublish } from '@/hooks/useNostrPublish';
import { Paperclip, Link as LinkIcon, FileText, HelpCircle } from 'lucide-react';
import { useEffect } from 'react';

type PostType = 'discussion' | 'link' | 'poll' | 'bounty';

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { mutateAsync: createEvent, isPending } = useNostrPublish();

  const [postType, setPostType] = useState<PostType>('discussion');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');

  useSeoMeta({
    title: 'Create Post - Zap News',
    description: 'Share a link or start a discussion on Zap News',
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    // Build content - title on first line, body after
    let content = title.trim();
    if (body.trim()) {
      content += '\n\n' + body.trim();
    }

    // Build tags
    const eventTags: string[][] = [];
    
    // Add URL as 'r' tag if it's a link post
    if (postType === 'link' && url.trim()) {
      eventTags.push(['r', url.trim()]);
    }

    // Add topic tags
    const topicList = tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    for (const topic of topicList) {
      eventTags.push(['t', topic]);
    }

    // Add a general zap-news tag for discovery
    eventTags.push(['t', 'zapnews']);

    try {
      const event = await createEvent({
        kind: 1,
        content,
        tags: eventTags,
        created_at: Math.floor(Date.now() / 1000),
      });

      // Navigate to the new post
      const noteId = nip19.noteEncode(event.id);
      navigate(`/${noteId}`);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-foreground mb-6">Create Post</h1>

        {/* Post type selector */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={postType === 'discussion' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPostType('discussion')}
            className="gap-2"
          >
            <FileText className="h-4 w-4" />
            discussion
          </Button>
          <Button
            variant={postType === 'link' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPostType('link')}
            className="gap-2"
          >
            <LinkIcon className="h-4 w-4" />
            link
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled
            className="gap-2"
          >
            <HelpCircle className="h-4 w-4" />
            poll
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled
            className="gap-2"
          >
            💰 bounty
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind?"
              className="h-12"
              required
            />
          </div>

          {/* URL (for link posts) */}
          {postType === 'link' && (
            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/article"
                className="h-12"
              />
            </div>
          )}

          {/* Body */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="body">Body {postType === 'link' && '(optional)'}</Label>
              <div className="flex items-center gap-2">
                <Tabs defaultValue="write" className="w-auto">
                  <TabsList className="h-8">
                    <TabsTrigger value="write" className="text-xs px-3">write</TabsTrigger>
                    <TabsTrigger value="preview" className="text-xs px-3">preview</TabsTrigger>
                  </TabsList>
                </Tabs>
                <button type="button" className="text-muted-foreground hover:text-foreground p-1">
                  <Paperclip className="h-4 w-4" />
                </button>
              </div>
            </div>
            <Textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={postType === 'link' ? 'Add some context (optional)' : 'Share your thoughts...'}
              className="min-h-[200px] resize-y"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="bitcoin, nostr, tech (comma separated)"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground">
              Add relevant tags to help others discover your post
            </p>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-between pt-4">
            <p className="text-sm text-muted-foreground">
              Posts cost 1 sat to prevent spam
            </p>
            <Button
              type="submit"
              disabled={!title.trim() || isPending}
              className="bg-[#f7d336] hover:bg-[#e5c22e] text-black font-semibold px-8"
            >
              {isPending ? 'posting...' : 'post'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
