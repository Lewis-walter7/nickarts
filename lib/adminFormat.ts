// Formatting for the admin pages. Safe on server and client. Dates use Nairobi time,
// so server and browser agree on what "today" is.
import { formatSize, type ArtworkDetails } from '@/lib/format';

const TIME_ZONE = 'Africa/Nairobi';

const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const monthKey = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit' });
const time = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' });
const dayMonthYear = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' });

/** "Today, 10:24", "Yesterday, 18:02", "18 Dec", or "18 Dec 2025" for an earlier year. */
export function orderDate(iso: string, now = new Date()): string {
    const date = new Date(iso);
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    if (dayKey.format(date) === dayKey.format(now)) return `Today, ${time.format(date)}`;
    if (dayKey.format(date) === dayKey.format(yesterday)) return `Yesterday, ${time.format(date)}`;
    const sameYear = dayKey.format(date).slice(0, 4) === dayKey.format(now).slice(0, 4);
    return (sameYear ? dayMonth : dayMonthYear).format(date);
}

export function isThisMonth(iso: string, now = new Date()): boolean {
    return monthKey.format(new Date(iso)) === monthKey.format(now);
}

/** Admin row meta: "2024 · Acrylic on canvas · 60 × 80 cm". Skips whatever is missing. */
export function workMeta(work: ArtworkDetails & { year?: string | null }): string {
    return [work.year ?? '', work.medium ?? '', formatSize(work)].filter(Boolean).join(' · ');
}

/** "1 piece", "3 pieces" */
export function plural(count: number, one: string, many = `${one}s`): string {
    return `${count} ${count === 1 ? one : many}`;
}
