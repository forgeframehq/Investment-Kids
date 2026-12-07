# Prices: the history replay and the data licence

## Why there are no live prices

SEBI, India's market regulator, stopped exchanges sharing real-time prices with virtual trading and fantasy
platforms in May 2024. Since 1 July 2026 a uniform 30-day lag applies to sharing and using price data for
education (circular of 8 May 2026, "Norms for Sharing and Usage of Price Data for Educational Purposes").
Little Bulls therefore never shows a live or recent price. It replays history that is years old. Get an Indian
securities lawyer to confirm this before launch; this file is not legal advice.

## How a season works

- A season is a calendar month in India. The market follows NSE hours: 9:15 am to 3:30 pm India time, Monday to
  Friday, shut on NSE holidays (the list is in `app/src/lib/replay.ts`; update it each December).
- Each real trading day plays one hidden week (five trading days of history), so a month covers about five
  months of history: long enough for a fall and a recovery.
- Players never see dates. Graph labels count weeks back from now ("W-12"). News cards describe events without
  naming the year. The period is named only in the reveal, which the server sends once the season has ended.
- Every price of a stock is multiplied by a secret number between 0.6 and 1.7, chosen per stock and season from
  the `SEASON_SALT` secret. Percentage moves, P/E and dividend yield are unchanged. Market cap is shown as a
  band (large, mid, small) because the rupee figure could be looked up.
- Each day's closing price comes from the season pack. The path between one close and the next is estimated,
  because the pack has no minute-by-minute history.

## Sample seasons

Until licensed history is loaded, `samplePack()` makes up a season: the whole market drifts up, falls hard and
recovers, and each stock follows it by its own beta. Nothing in it is a real price, and the app shows "Sample
season" on the home screen. Never remove that notice while the prices are made up.

## What a real season needs

For each stock in `app/src/data/stocks.ts`, over the hidden period plus about a year before it:

- the daily closing price, adjusted for splits and bonus issues,
- profit per share over the past year (for P/E), at each quarterly result,
- the dividend per share, the size band, beta and sales growth.

Plus five to eight news cards and the reveal text. Companies that listed recently (Swiggy, Nykaa, Paytm, LIC,
Zomato, Devyani, IRCTC) can only be in seasons that replay a period after they listed.

## The licence (not settled yet)

- NSE's own historical data terms forbid selling, reproducing or distributing the data, or using it
  commercially, without written consent from NSE Data & Analytics. The free end-of-day files are for a person's
  own use. A paid app that shows NSE history needs a licence, from NSE Data & Analytics
  (marketdata@nse.co.in) or from a data vendor whose licence covers showing the data to app users.
- Whether scaled prices count as "derived data" under such a licence is a question for the licensor.
- Ask the licensor three things: the cost for end-of-day history of about 55 securities; whether display in a
  paid educational app with a 30-day-plus lag is covered; and whether prices shown multiplied by a factor
  change anything.

## Where real seasons will live

This repo is public, so a real pack must never be committed: it would give the period away and may breach the
data licence. Real packs are to be loaded into the server's database through an admin route guarded by a secret
(not built yet). The server then uses the loaded pack for a season and falls back to a sample only when there
is none.
