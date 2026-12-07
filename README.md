# Little Bulls

A stock market learning game for children in India, about 12 to 16. Players get ₹1,00,000 of practice money,
buy and sell Indian companies they know, work through short lessons, and (soon) compete in leagues with friends.

It is an Android app and a website built from the same code, plus a small server.

**Status (December 2026): early build.** The price engine, rupees, the Indian stock list and the Little Bulls
look are in. Still to come: friends leagues, sign-up with a parent's consent, the lessons rewritten for India,
and real market history. See "Not built yet".

## How prices work

Little Bulls does not show live prices. India's market regulator, SEBI, does not allow live prices in virtual
trading apps and sets a 30-day lag for education. Each season instead **replays a hidden stretch of market
history**:

- A season lasts a calendar month. The market keeps NSE hours (9:15 am to 3:30 pm India time, Monday to Friday).
- Each real trading day plays one hidden week, so a season covers about five months of history.
- Players are not told which period it is. There are no dates on the graphs, and every price is multiplied by a
  secret number per stock so it cannot be matched to a real chart. The percentage moves are the real ones.
- When the season ends the app reveals the period and what was happening.

**Right now seasons are samples with made-up prices**, and the home screen says so. Real history needs a data
licence that is not arranged yet. `docs/data.md` has the details.

## The app

- **Market**: about 50 Indian companies and three funds, in groups, with a search box and a watchlist.
- **Stock page**: what the company does, graphs, and markers (market cap band, P/E, dividend, beta, 52-week
  range) that each explain themselves when tapped.
- **Trading**: market orders in practice rupees. An order placed while the market is shut waits for the open.
  A short "check before you buy" coach runs before the first few buys.
- **Portfolio**: value, today's change, allocation by group, badges and a rank ladder.
- **Learn**: lessons with quizzes, flashcards, and any finance word can be tapped to see what it means.
- **Settings**: light or dark, colour, text size, less motion.

There are no prizes and nothing can be won or bought.

## The server

1. Deploy it. In the Cloudflare dashboard: Workers & Pages → Create application → Import a repository → this
   repo. Set the project name to `little-bulls` (it must match `name` in `backend/wrangler.jsonc`), the root
   directory to `backend`, and the build command to `node build-web.mjs`. That command builds the website, so
   the same address is the web app; Cloudflare's builds ignore the build command in `wrangler.jsonc`, so it has
   to be typed in. The D1 database already exists (its id is in `backend/wrangler.jsonc`) and the tables create
   themselves on first use.
2. Add one secret (Worker → Settings → Variables and Secrets): `SEASON_SALT`, any long random text. It is mixed
   into the secret price multipliers. Set it once; changing it mid-season makes every price jump.
3. The app is built to use `https://little-bulls.forgeframehq.workers.dev` (see `.github/workflows/android.yml`;
   the repository variable `LITTLE_BULLS_SERVER_URL` overrides it). The website needs nothing: it uses the
   address it was loaded from.

### Get an APK

Create or change the file `.github/apk-build` and push. GitHub builds the APK in about 20 minutes and attaches
it to the `latest` release as `LittleBulls.apk`.

## Code layout

- `app/` — the Expo app. Screens in `src/app`, shared controls in `src/ui`, data and maths in `src/lib`,
  bundled content in `src/data`.
- `app/src/lib/replay.ts` — the history replay: trading hours, seasons, prices, graphs and markers.
- `backend/` — the Cloudflare Worker and D1 database. The whole server is `src/index.ts`.
- `tests/` — `replay.test.ts` for the replay maths, and a browser test of the whole app.
- `docs/data.md` — the replay and the data licence. `docs/lessons.md` — what cost time before.

## Testing

```bash
cd app && npx tsc --noEmit
CI=1 npx expo export --platform android --output-dir /tmp/out
cd ../backend && npx tsc --noEmit
cd .. && node --experimental-strip-types tests/replay.test.ts
```

The browser test (`tests/run-e2e.sh`) was written for the Bermuda app this one started from and fails until it
is rewritten for Little Bulls.

## Not built yet

- Real market history (needs a data licence; see `docs/data.md`) and the admin route to load a season.
- Friends leagues by code, a weekly board, a score that mixes return with spreading risk and learning, and
  late joiners "warming up" until the next season. The server still has the Bermuda app's teacher and class
  routes; leagues will replace them.
- Sign-up with a nickname and a parent's consent.
- Lessons, quizzes and glossary rewritten for India (NSE and BSE, Nifty and Sensex, SEBI, demat), with one
  lesson per marker: market cap, EPS, P/E, dividend yield, debt, beta.
- Markers that unlock as their lesson is passed, a report card at the end of the season, and a coach that points
  out beginner mistakes such as panic-selling.
- Company logos (stocks show a lettered tile).

## Where it came from

Little Bulls started in December 2026 as a copy of Investors Club, a stock market game for schools in Bermuda
by the same author. The two are separate products.
