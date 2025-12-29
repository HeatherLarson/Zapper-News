/**
 * Convert a Unix timestamp to a human-readable "time ago" string
 */
export function timeAgo(timestamp: number): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - timestamp;

  if (diff < 60) {
    return 'just now';
  }

  if (diff < 3600) {
    const minutes = Math.floor(diff / 60);
    return `${minutes}m`;
  }

  if (diff < 86400) {
    const hours = Math.floor(diff / 3600);
    return `${hours}h`;
  }

  if (diff < 604800) {
    const days = Math.floor(diff / 86400);
    return `${days}d`;
  }

  if (diff < 2592000) {
    const weeks = Math.floor(diff / 604800);
    return `${weeks}w`;
  }

  if (diff < 31536000) {
    const months = Math.floor(diff / 2592000);
    return `${months}mo`;
  }

  const years = Math.floor(diff / 31536000);
  return `${years}y`;
}

/**
 * Format a number with SI suffixes (k, m, b)
 */
export function formatNumber(num: number): string {
  if (num < 1000) return num.toString();
  if (num < 1000000) return `${(num / 1000).toFixed(num < 10000 ? 1 : 0)}k`;
  if (num < 1000000000) return `${(num / 1000000).toFixed(1)}m`;
  return `${(num / 1000000000).toFixed(1)}b`;
}
