// "just now", "5 minutes ago", "3 hours ago", "2 days ago"
export function timeAgo(value: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export const RESEND_AFTER_HOURS = 24;

// Whether a request can be emailed again. Matches the limit in the send-request function.
export function canResend(lastEmailedAt: string | null, now = Date.now()): boolean {
  if (!lastEmailedAt) return true;
  return now - new Date(lastEmailedAt).getTime() >= RESEND_AFTER_HOURS * 36e5;
}
