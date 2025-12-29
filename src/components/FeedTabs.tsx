import { cn } from '@/lib/utils';

type FeedType = 'hot' | 'recent' | 'top';

interface FeedTabsProps {
  active: FeedType;
  onChange: (type: FeedType) => void;
}

export function FeedTabs({ active, onChange }: FeedTabsProps) {
  const tabs: { id: FeedType; label: string }[] = [
    { id: 'hot', label: 'hot' },
    { id: 'recent', label: 'recent' },
    { id: 'top', label: 'top' },
  ];

  return (
    <div className="flex items-center gap-4">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "text-sm font-medium transition-colors pb-1",
            active === tab.id
              ? "text-foreground border-b-2 border-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
