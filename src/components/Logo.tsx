import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <svg
      viewBox="0 0 52 26"
      className={cn("h-8 w-auto", className)}
      fill="currentColor"
    >
      {/* 
        Z as lightning bolt style matching Stacker News' S
        Sharp angular design with thick strokes
      */}
      <path
        d="M3 1 L17 1 L14.5 9 L21 9 L5 25 L9 13 L2 13 Z"
        fill="currentColor"
      />
      {/* 
        N with italic styling matching Stacker News
        Bold strokes with slight angle
      */}
      <path
        d="M25 1 L30 1 L30 13.5 L42 1 L48 1 L48 25 L43 25 L43 12.5 L31 25 L25 25 Z"
        fill="currentColor"
      />
    </svg>
  );
}
