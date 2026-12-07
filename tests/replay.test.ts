// Checks the history replay on its own: node --experimental-strip-types tests/replay.test.ts
import { PER_DAY, clockAt, history, intraday, marketOpen, markers, newsSoFar, quote, samplePack, scaleOf, seasonDays } from '../app/src/lib/replay.ts';

let failed = 0;
const check = (ok: boolean, what: string) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) failed++; };
const at = (india: string) => Date.parse(`${india}+05:30`);

check(marketOpen(new Date(at('2026-12-07T09:15:00'))) && !marketOpen(new Date(at('2026-12-07T09:14:00'))), 'opens at 9:15 am India time');
check(marketOpen(new Date(at('2026-12-07T15:29:00'))) && !marketOpen(new Date(at('2026-12-07T15:30:00'))), 'closes at 3:30 pm India time');
check(!marketOpen(new Date(at('2026-12-05T11:00:00'))) && !marketOpen(new Date(at('2026-12-25T11:00:00'))), 'shut on Saturday and on Christmas Day');
check(seasonDays('2026-12').length === 22 && seasonDays('2026-12')[0] === '2026-12-01', 'December 2026 has 22 trading days');

const c0 = clockAt(at('2026-12-01T09:15:00'));
const mid = clockAt(at('2026-12-07T12:22:30')); // fifth session, halfway
const shut = clockAt(at('2026-12-07T20:00:00'));
const sat = clockAt(at('2026-12-12T12:00:00'));
check(c0.pos === 0 && c0.session === 0, 'the season starts at the first open');
check(Math.abs(mid.pos - (4 * PER_DAY + 2.5)) < 0.01 && mid.session === 4, 'halfway through the fifth session is hidden day 22.5');
check(shut.pos === 5 * PER_DAY && sat.pos === 9 * PER_DAY && sat.session === 8, 'after the close and at the weekend the replay waits');

const symbols = ['RELIANCE', 'TCS', 'MRF', 'NIFTYBEES'];
const pack = samplePack('2026-12', symbols);
const r = (ms: number, salt = 's1') => ({ pack, salt, clock: clockAt(ms) });
const now = at('2026-12-07T12:22:30');
const q = quote(r(now), 'RELIANCE', now)!;
check(q.price > 0 && q.lo! <= q.price && q.price <= q.hi! && q.lo! <= q.prev && q.prev <= q.hi!, 'a quote has a price inside today\'s low and high');
check(quote(r(now), 'RELIANCE', now)!.price === q.price, 'the same moment always gives the same price');
const steps = intraday(r(now), 'RELIANCE', now);
check(steps.length === 13 && steps[0].c === q.prev && steps[0].t === at('2026-12-07T09:15:00'), 'today\'s graph starts at the open, one step every 15 minutes');
const closeQ = quote(r(at('2026-12-07T15:30:00')), 'RELIANCE', 0)!;
const nextOpen = quote(r(at('2026-12-08T09:15:00')), 'RELIANCE', 0)!;
check(closeQ.price === nextOpen.price && nextOpen.prev === closeQ.price, 'the next session opens where the last one closed');
const h = history(r(now), 'RELIANCE');
check(h.length === 251, 'history holds about a year of closes');
check(h[h.length - 1].d === 'Now' && h[h.length - 1].c === q.price && h.every((x) => !/\d{4}/.test(x.d)), 'history ends at the current price and carries no dates');
const a = scaleOf('s1', pack, 'RELIANCE'); const b = scaleOf('s2', pack, 'RELIANCE');
check(a >= 0.6 && a <= 1.7 && a !== b, 'the secret multiplier is between 0.6 and 1.7 and depends on the salt');
const q2 = quote(r(now, 's2'), 'RELIANCE', now)!;
check(Math.abs(q.price / q.prev - q2.price / q2.prev) < 0.001 && q.price !== q2.price, 'scaling changes the rupee price but not the percentage move');
const m1 = markers(r(now), 'TCS', now)!; const m2 = markers(r(now, 's2'), 'TCS', now)!;
check(m1.pe === m2.pe && m1.div === m2.div && m1.yr === m2.yr && m1.hi !== m2.hi, 'P/E, dividend yield and the yearly change are the same whatever the multiplier');
check(!!m1.size && m1.lo! <= m1.hi!, 'markers give the size band and the 52-week range');
const fund = markers(r(now), 'NIFTYBEES', now)!;
check(!fund.size && fund.pe === undefined, 'a fund has no size band and no P/E');
check(newsSoFar(r(at('2026-12-01T10:00:00'))).length === 1 && newsSoFar(r(at('2026-12-31T16:00:00'))).length >= 3, 'news cards arrive as the season plays');
const end = quote(r(at('2026-12-31T16:00:00')), 'MRF', 0)!;
check(end.price > 0 && Number.isFinite(end.price), 'the last day of the season still has prices');
process.exit(failed ? 1 : 0);
