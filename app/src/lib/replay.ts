// The history replay: Little Bulls' price source. A season plays a hidden stretch of market history. Each real
// trading day (NSE hours) plays one hidden week, so a month-long season covers about five months.
// Students never see the dates, and every price is multiplied by a secret number per stock, so the period
// cannot be looked up. The percentage moves are untouched, and so are ratios such as P/E.
// Keep this file free of React Native imports: the server bundles it too.
import type { HistoryPoint, IntraPoint, Markers, Quote } from './types';

// ---------- India time and NSE trading hours ----------

const IST = 330 * 60_000; // India is UTC+5:30 all year; there is no daylight saving
const OPENS = 9 * 60 + 15; // 9:15 am
const CLOSES = 15 * 60 + 30; // 3:30 pm
export const SESSION = CLOSES - OPENS; // 375 minutes
/** Hidden days played per real trading day: one week. */
export const PER_DAY = 5;
const DAY = 86400_000;
export const STEP = 15 * 60_000; // one step of the "today" graph

// Days NSE is shut, as India dates. NSE publishes each year's list in December: update this then.
// 2027 has only the fixed-date holidays that fall on a weekday so far.
const HOLIDAYS = new Set(['2026-12-25', '2027-01-26']);

/** The date in India as YYYY-MM-DD. */
export const indiaDay = (ms: number) => new Date(ms + IST).toISOString().slice(0, 10);
/** Minutes since midnight in India. */
export const indiaMinutes = (ms: number) => { const d = new Date(ms + IST); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
/** True for a day NSE trades: Monday to Friday, except market holidays. */
export function tradingDay(day: string): boolean {
  const w = new Date(`${day}T00:00:00Z`).getUTCDay();
  return w >= 1 && w <= 5 && !HOLIDAYS.has(day);
}
/** True during NSE trading hours: 9:15 am to 3:30 pm India time on a trading day. */
export function marketOpen(now = new Date()): boolean {
  const ms = now.getTime();
  const m = indiaMinutes(ms);
  return tradingDay(indiaDay(ms)) && m >= OPENS && m < CLOSES;
}
/** When the market next opens (ms), looking up to ten days ahead. 0 if it is open now or nothing was found. */
export function nextOpenAt(now = new Date()): number {
  if (marketOpen(now)) return 0;
  const ms = now.getTime();
  for (let i = 0; i < 10; i++) {
    const day = indiaDay(ms + i * DAY);
    const at = Date.parse(`${day}T00:00:00Z`) - IST + OPENS * 60_000;
    if (tradingDay(day) && at > ms) return at;
  }
  return 0;
}
/** When today's session closes (ms). Only meaningful while the market is open. */
export const closesAt = (now = new Date()) => Date.parse(`${indiaDay(now.getTime())}T00:00:00Z`) - IST + CLOSES * 60_000;

// ---------- seasons ----------

/** A season is a calendar month in India: "2026-12". */
export const seasonId = (ms: number) => indiaDay(ms).slice(0, 7);
/** The trading days of a season, oldest first. */
export function seasonDays(id: string): string[] {
  const out: string[] = [];
  for (let t = Date.parse(`${id}-01T00:00:00Z`); new Date(t).toISOString().slice(0, 7) === id; t += DAY) {
    const day = new Date(t).toISOString().slice(0, 10);
    if (tradingDay(day)) out.push(day);
  }
  return out;
}
export interface Clock {
  season: string;
  /** How far the hidden history has played, in hidden days. 12.4 is partway through hidden day 13. */
  pos: number;
  /** Which trading day of the season the latest session is (0 = first), or -1 before the first one. */
  session: number;
  /** How many trading days the season has. */
  sessions: number;
}
/** Where the replay is at a moment in real time. */
export function clockAt(ms: number): Clock {
  const season = seasonId(ms);
  const days = seasonDays(season);
  const today = indiaDay(ms);
  const done = days.filter((d) => d < today).length; // sessions fully played before today
  if (!tradingDay(today)) return { season, pos: done * PER_DAY, session: done - 1, sessions: days.length };
  const part = Math.max(0, Math.min(1, (indiaMinutes(ms) - OPENS) / SESSION));
  return { season, pos: (done + part) * PER_DAY, session: done, sessions: days.length };
}

// ---------- season packs ----------

export interface PackStock {
  /** Real closing prices, one per hidden day. The first `lead` of them are history from before the season. */
  closes: number[];
  /** Profit per share over the past year, in real rupees, one per hidden day. 0 or less means no profit. */
  eps: number[];
  /** Dividend per share over a year, in real rupees. */
  div: number;
  /** Left out for a fund, which is not one company. */
  size?: 'Large' | 'Mid' | 'Small';
  beta: number;
  /** Sales growth over the past year, in percent. */
  growth: number;
}
export interface News { day: number; title: string; text: string }
export interface Pack {
  id: string;
  /** True for made-up prices used until licensed history is loaded. The app says so on screen. */
  sample: boolean;
  /** Hidden days of history before the season starts, for the graphs and the 52-week range. */
  lead: number;
  stocks: Record<string, PackStock>;
  /** News cards. They describe what is happening without giving the year away. */
  news: News[];
  /** Shown when the season ends: which period it was and what happened. */
  reveal: { title: string; text: string };
}

export function seed(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) / 4294967296;
}
/** Roughly bell-shaped, between -1 and 1. */
const bell = (key: string) => (seed(key + 'a') + seed(key + 'b') + seed(key + 'c') - 1.5) / 1.5;
const round2 = (v: number) => Math.round(v * 100) / 100;

const LEAD = 250;
const SEASON_DAYS = 24 * PER_DAY; // more than any month has

/**
 * A made-up season, so the app can be built and tested before licensed history is loaded. The whole market
 * drifts up, falls hard partway through and recovers, and each stock follows it by its own beta plus its own
 * noise. Nothing here is a real price. See docs/data.md.
 */
// Rough size bands and the stocks with no profit to divide by, so a sample season does not show something
// plainly wrong about a real company. A real pack carries these for its own period.
const MID = new Set(['JUBLFOOD', 'NYKAA', 'PAYTM', 'PAGEIND', 'IRCTC', 'MRF', 'SWIGGY']);
const SMALL = new Set(['DEVYANI', 'BATAINDIA']);
const NO_PE = new Set(['SWIGGY', 'NIFTYBEES', 'JUNIORBEES', 'GOLDBEES']);

export function samplePack(id: string, symbols: string[]): Pack {
  const total = LEAD + SEASON_DAYS;
  const fallAt = LEAD + 25 + Math.floor(seed(id + 'fall') * 30);
  const market: number[] = [];
  for (let i = 0; i < total; i++) {
    let r = 0.0004 + bell(`${id}m${i}`) * 0.012;
    if (i >= fallAt && i < fallAt + 15) r -= 0.018; // the fall: about a quarter off in three weeks
    if (i >= fallAt + 15 && i < fallAt + 60) r += 0.006; // the recovery
    market.push(r);
  }
  const stocks: Record<string, PackStock> = {};
  for (const s of symbols) {
    const beta = round2(0.5 + seed(s + 'beta') * 1.2);
    const drift = (seed(id + s + 'drift') - 0.45) * 0.0012;
    let price = 80 + seed(s + 'base') * 3000;
    const pe = 10 + seed(s + 'pe') * 45;
    let eps = NO_PE.has(s) ? 0 : price / pe;
    const closes: number[] = [];
    const epsList: number[] = [];
    for (let i = 0; i < total; i++) {
      price *= 1 + beta * market[i] + drift + bell(`${id}${s}${i}`) * 0.014;
      closes.push(round2(price));
      if (i % 63 === 62) eps *= 1 + (seed(`${id}${s}q${i}`) - 0.4) * 0.12; // new quarterly results
      epsList.push(round2(eps));
    }
    stocks[s] = { closes, eps: epsList, div: NO_PE.has(s) || seed(s + 'div') < 0.3 ? 0 : round2(closes[LEAD] * seed(s + 'yield') * 0.035), ...(s.endsWith('BEES') ? {} : { size: SMALL.has(s) ? 'Small' as const : MID.has(s) ? 'Mid' as const : 'Large' as const }), beta, growth: Math.round((seed(id + s + 'g') - 0.3) * 40) };
  }
  const at = fallAt - LEAD;
  return {
    id, sample: true, lead: LEAD, stocks,
    news: [
      { day: 0, title: 'A new season begins', text: 'Companies are reporting steady sales and investors are calm.' },
      { day: Math.max(1, at - 4), title: 'Worrying headlines', text: 'There is talk of trouble abroad. Some investors are starting to sell.' },
      { day: at + 2, title: 'Markets fall sharply', text: 'Bad news has frightened investors and prices are dropping across the market.' },
      { day: at + 16, title: 'Signs of calm', text: 'The worst fears are easing. Some investors are buying again.' },
      { day: at + 45, title: 'Prices are climbing back', text: 'Company results are better than feared and the market is recovering.' },
    ].filter((n) => n.day < SEASON_DAYS),
    reveal: { title: 'A sample season', text: 'These prices were made up for testing. Real seasons replay a real stretch of Indian market history and name it here.' },
  };
}

// ---------- prices from a pack ----------

/** The secret number every price of one stock is multiplied by this season, between 0.6 and 1.7. */
export const scaleOf = (salt: string, pack: Pack, symbol: string) => 0.6 + seed(`${salt}|${pack.id}|${symbol}`) * 1.1;

/** How many hidden days of the season the pack holds. */
export const packDays = (pack: Pack) => Object.values(pack.stocks)[0].closes.length - pack.lead;

/**
 * The real (unscaled) price of a stock at a position in the hidden history. Each day's close is real; the
 * path between one close and the next is estimated, because minute-by-minute history is not in the pack.
 */
function realAt(pack: Pack, symbol: string, pos: number): number {
  const st = pack.stocks[symbol];
  const last = st.closes.length - pack.lead;
  const p = Math.max(0, Math.min(pos, last));
  const day = Math.min(Math.floor(p), last - 1);
  const f = p - day;
  const from = st.closes[pack.lead + day - 1];
  const to = st.closes[pack.lead + day];
  const k = `${pack.id}${symbol}${day}`;
  const wobble = Math.sin(Math.PI * f) * (Math.sin(f * 7 + seed(k + 'p') * 6) * 0.5 + Math.sin(f * 17 + seed(k + 'q') * 6) * 0.25) * 0.012;
  return from + (to - from) * f + from * wobble;
}

export interface Replay { pack: Pack; salt: string; clock: Clock }

const priceAt = (r: Replay, symbol: string, pos: number) => round2(realAt(r.pack, symbol, pos) * scaleOf(r.salt, r.pack, symbol));
/** Where the latest session started, in hidden days. */
const sessionStart = (c: Clock) => Math.max(0, c.session) * PER_DAY;

export function quote(r: Replay, symbol: string, now: number): Quote | null {
  if (!r.pack.stocks[symbol]) return null;
  const start = sessionStart(r.clock);
  const price = priceAt(r, symbol, r.clock.pos);
  const prev = priceAt(r, symbol, start);
  let hi = Math.max(price, prev);
  let lo = Math.min(price, prev);
  for (let p = start; p < r.clock.pos; p += PER_DAY / 25) {
    const v = priceAt(r, symbol, p);
    if (v > hi) hi = v;
    if (v < lo) lo = v;
  }
  return { price, prev, at: now, hi, lo, open: prev };
}

/** The latest session in 15-minute steps of real time, oldest first. */
export function intraday(r: Replay, symbol: string, now: number): IntraPoint[] {
  if (!r.pack.stocks[symbol] || r.clock.session < 0) return [];
  const day = seasonDays(r.clock.season)[r.clock.session];
  const opened = Date.parse(`${day}T00:00:00Z`) - IST + OPENS * 60_000;
  const start = sessionStart(r.clock);
  const out: IntraPoint[] = [];
  for (let i = 0; i <= SESSION / 15; i++) {
    const t = opened + i * STEP;
    if (t > now) break;
    out.push({ t, c: priceAt(r, symbol, start + (i * 15 * PER_DAY) / SESSION) });
  }
  return out;
}

/**
 * Daily closes up to now, oldest first: about a year. `d` is a label, not a date: the calendar is hidden, so a
 * point is named by how many weeks before now it was ("W-12") and the newest is "Now".
 */
export function history(r: Replay, symbol: string): HistoryPoint[] {
  const st = r.pack.stocks[symbol];
  if (!st) return [];
  const scale = scaleOf(r.salt, r.pack, symbol);
  const done = Math.min(Math.floor(r.clock.pos), packDays(r.pack)); // hidden days fully played
  const end = r.pack.lead + done; // closes[0..end-1] are known
  const from = Math.max(0, end - 250);
  const out: HistoryPoint[] = [];
  for (let i = from; i < end; i++) out.push({ d: `W-${Math.ceil((end - i) / PER_DAY)}`, c: round2(st.closes[i] * scale) });
  out.push({ d: 'Now', c: priceAt(r, symbol, r.clock.pos) });
  return out;
}

export function markers(r: Replay, symbol: string, now: number): Markers | null {
  const st = r.pack.stocks[symbol];
  if (!st) return null;
  const scale = scaleOf(r.salt, r.pack, symbol);
  const done = Math.min(Math.floor(r.clock.pos), packDays(r.pack) - 1);
  const i = r.pack.lead + done;
  const real = realAt(r.pack, symbol, r.clock.pos);
  const year = st.closes.slice(Math.max(0, i - 250), i).concat(real);
  const eps = st.eps[Math.min(i, st.eps.length - 1)];
  const out: Markers = { at: now, beta: st.beta, growth: st.growth };
  if (st.size) out.size = st.size;
  if (eps > 0) out.pe = Math.round((real / eps) * 10) / 10; // a ratio: the secret multiplier cancels out
  out.div = Math.round((st.div / real) * 10000) / 100;
  out.hi = round2(Math.max(...year) * scale);
  out.lo = round2(Math.min(...year) * scale);
  out.yr = Math.round((real / year[0] - 1) * 1000) / 10;
  return out;
}

/** News cards so far, newest first. */
export const newsSoFar = (r: Replay) => r.pack.news.filter((n) => n.day <= r.clock.pos).sort((a, b) => b.day - a.day);
