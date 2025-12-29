import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLoginActions } from '@/hooks/useLoginActions';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Zap, Github } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const { extension: loginWithExtension } = useLoginActions();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useSeoMeta({
    title: 'Login - Zap News',
    description: 'Log in to Zap News with Nostr',
  });

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleNostrLogin = async () => {
    setIsLoggingIn(true);
    try {
      await loginWithExtension();
      navigate('/');
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Nostr running icon (ostrich)
  const NostrIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
    </svg>
  );

  // Twitter/X icon
  const XIcon = () => (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-md mx-auto px-6 py-12">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Login</h1>
            <p className="mt-2 text-muted-foreground">
              Ain't you a sight for sore eyes.
            </p>
          </div>

          <div className="space-y-3">
            {/* Lightning Login */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#f7d336] hover:bg-[#e5c22e] border-[#f7d336] hover:border-[#e5c22e] text-black font-semibold justify-center gap-3"
              disabled
            >
              <Zap className="h-5 w-5" />
              Login with Lightning
            </Button>

            {/* Nostr Login */}
            <Button
              onClick={handleNostrLogin}
              disabled={isLoggingIn}
              className="w-full h-12 bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-semibold justify-center gap-3"
            >
              <NostrIcon />
              {isLoggingIn ? 'Connecting...' : 'Login with Nostr'}
            </Button>

            {/* Github Login */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#1a1a1a] hover:bg-[#2a2a2a] border-[#1a1a1a] hover:border-[#2a2a2a] text-white font-semibold justify-center gap-3"
              disabled
            >
              <Github className="h-5 w-5" />
              Login with Github
            </Button>

            {/* Twitter/X Login */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#1d9bf0] hover:bg-[#1a8cd8] border-[#1d9bf0] hover:border-[#1a8cd8] text-white font-semibold justify-center gap-3"
              disabled
            >
              <XIcon />
              Login with Twitter
            </Button>
          </div>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-background px-3 text-muted-foreground">or</span>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="email" className="text-sm font-medium">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="email@example.com"
              disabled
              className="h-12"
            />
            <Button
              className="w-full h-12 bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold"
              disabled
            >
              Login with Email
            </Button>
          </div>

          <div className="text-center pt-2">
            <p className="text-sm text-muted-foreground">
              New to town?{' '}
              <Link to="/signup" className="text-[#3b82f6] hover:underline font-medium">
                sign up
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
