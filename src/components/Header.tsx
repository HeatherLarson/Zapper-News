import { Link, useNavigate } from 'react-router-dom';
import { nip19 } from 'nostr-tools';
import { Search, ArrowLeft, Moon, Sun, Bot } from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useAuthor } from '@/hooks/useAuthor';
import { useExchangeRate } from '@/hooks/useExchangeRate';
import { useTheme } from '@/hooks/useTheme';
import { genUserName } from '@/lib/genUserName';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLoginActions } from '@/hooks/useLoginActions';

interface HeaderProps {
  showBack?: boolean;
}

export function Header({ showBack = false }: HeaderProps) {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const author = useAuthor(user?.pubkey);
  const { data: rate } = useExchangeRate();
  const { logout } = useLoginActions();
  const { theme, setTheme } = useTheme();

  const displayName = author.data?.metadata?.name || (user ? genUserName(user.pubkey) : null);
  const formattedRate = rate ? `$${Math.round(rate).toLocaleString()}` : '';
  const npub = user?.pubkey ? nip19.npubEncode(user.pubkey) : '';

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <Link to="/" className="flex items-center">
            <span className="text-3xl font-serif italic font-bold text-foreground tracking-tight">
              SN
            </span>
          </Link>

          <Link to="/search" className="text-muted-foreground hover:text-foreground transition-colors">
            <Search className="h-5 w-5" />
          </Link>
        </div>

        {/* Center - BTC price */}
        {formattedRate && (
          <div className="text-base text-foreground hidden sm:block">
            {formattedRate}
          </div>
        )}

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Dark mode toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 px-2 py-1 text-sm font-medium text-[#3b82f6] hover:text-[#2563eb] transition-colors">
                  @{displayName}
                  <Bot className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate(`/${npub}`)}>
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/login"
              className="text-muted-foreground hover:text-foreground transition-colors text-sm"
            >
              login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
