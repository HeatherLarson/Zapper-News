import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSeoMeta } from '@unhead/react';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLoginActions } from '@/hooks/useLoginActions';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Zap, Github, Key } from 'lucide-react';
import { useEffect } from 'react';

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

  return (
    <div className="min-h-screen bg-background">
      <Header showBack />

      <main className="max-w-md mx-auto px-4 py-12">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Login</h1>
            <p className="mt-2 text-muted-foreground italic">
              Ain't you a sight for sore eyes.
            </p>
          </div>

          <div className="space-y-3">
            {/* Lightning Login - placeholder for now */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#f7d336] hover:bg-[#e5c22e] border-[#f7d336] text-black font-semibold justify-center gap-3"
              disabled
            >
              <Zap className="h-5 w-5" />
              Login with Lightning
            </Button>

            {/* Nostr Login */}
            <Button
              onClick={handleNostrLogin}
              disabled={isLoggingIn}
              className="w-full h-12 bg-[#9333ea] hover:bg-[#7e22ce] text-white font-semibold justify-center gap-3"
            >
              <Key className="h-5 w-5" />
              {isLoggingIn ? 'Connecting...' : 'Login with Nostr'}
            </Button>

            {/* Github Login - placeholder */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#171717] hover:bg-[#262626] border-[#171717] text-white font-semibold justify-center gap-3"
              disabled
            >
              <Github className="h-5 w-5" />
              Login with Github
            </Button>

            {/* Twitter Login - placeholder */}
            <Button
              variant="outline"
              className="w-full h-12 bg-[#1d9bf0] hover:bg-[#1a8cd8] border-[#1d9bf0] text-white font-semibold justify-center gap-3"
              disabled
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Login with X
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-background px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="email">Email</Label>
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

          <div className="text-center">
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
