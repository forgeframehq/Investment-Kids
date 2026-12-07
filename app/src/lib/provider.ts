// The market clock in words. Little Bulls follows NSE trading hours: 9:15 am to 3:30 pm India time, Monday to
// Friday, except market holidays. The hours and the replay itself live in replay.ts.
// Keep this file free of React Native imports: the server bundles it too.
import { closesAt, indiaDay, marketOpen, nextOpenAt } from './replay';

export { marketOpen };

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** "today", "tomorrow" or a weekday name, for a moment in the future, by India's calendar. */
function dayWord(now: Date, at: number, on = false): string {
  const days = Math.round((Date.parse(indiaDay(at)) - Date.parse(indiaDay(now.getTime()))) / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `${on ? 'on ' : ''}${DAYS[new Date(`${indiaDay(at)}T12:00:00Z`).getUTCDay()]}`;
}

/**
 * A sentence saying when the market next opens, in India time. `open` is whether trading is open now; it
 * differs from the clock only in tests.
 */
export function nextOpenText(now = new Date(), open = marketOpen(now)): string {
  if (!open && marketOpen(now)) return 'The market is closed.';
  if (open) return 'The market is open until 3:30 pm India time.';
  const at = nextOpenAt(now);
  return at ? `The market is closed. It opens ${dayWord(now, at, true)} at 9:15 am India time.` : 'The market is closed.';
}

/** "3h 12m", "1d 21h" or "8m": a length of time in the two biggest units that matter. */
function span(ms: number): string {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m >= 1440) return `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h`;
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return `${m}m`;
}

export interface MarketClock {
  open: boolean;
  /** The main line, like "Market open" or "Market closed". */
  title: string;
  /** What comes next, like "closes in 3h 12m (3:30 pm)" or "opens Monday 9:15 am, in 1d 21h". India time. */
  detail: string;
  /** True in the last 15 minutes of the day: an order placed after the close waits for the next open. */
  soon: boolean;
}
/**
 * The market clock: open or closed, and how long until that changes. `open` is whether trading is open now; it
 * differs from the real clock only in tests, and then there is no countdown.
 */
export function marketClock(now = new Date(), open = marketOpen(now)): MarketClock {
  const real = marketOpen(now);
  if (open !== real) return { open, title: open ? 'Market open' : 'Market closed', detail: '', soon: false };
  if (open) {
    const left = closesAt(now) - now.getTime();
    const soon = left <= 15 * 60000;
    return { open, title: soon ? 'Market closing soon' : 'Market open', detail: `closes in ${span(left)} (3:30 pm)`, soon };
  }
  const at = nextOpenAt(now);
  if (!at) return { open, title: 'Market closed', detail: '', soon: false };
  return { open, title: 'Market closed', detail: `opens ${dayWord(now, at)} 9:15 am, in ${span(at - now.getTime())}`, soon: false };
}
