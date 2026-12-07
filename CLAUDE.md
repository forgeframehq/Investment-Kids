# Little Bulls

A stock market learning game for children in India (about 12 to 16): practice money in rupees (never call it
"pretend"; the tag reads "Practice money, not real"), Indian companies, lessons, flashcards and friends leagues.
Prices come from a **history replay**: each season plays a hidden stretch of market history, never live prices.
`README.md` says what the app does and how to deploy it. `docs/data.md` explains the replay and the data
licence. `docs/lessons.md` records what cost time before; add to it whenever something takes more than a few
minutes to figure out.

The app started on 2026-12-06 as a copy of Investors Club (`forgeframehq/Investors-Club`, the Bermuda schools
app). The two are separate products: never change that repo for Little Bulls, and never point this one at its
server or database.

## How we work

- Sudhi works from his phone. He does not run builds locally.
- Once the Cloudflare Worker is connected to this repo, every push to `main` redeploys the website and server
  (`https://little-bulls.forgeframehq.workers.dev`). That is where he looks first.
- **The APK is built only when he asks for one.** To ask GitHub for it, create or change `.github/apk-build`
  (any text, such as the version code) and push. It takes about 20 minutes; then send him the download link
  with what changed and what to check. The latest APK is always `releases/download/latest/LittleBulls.apk`.
- **Talk first, build on "go".** For anything beyond a small fix, reply with a short list of what you would
  build and any choices he needs to make, and wait for his go-ahead before writing code.
- Tell him plainly what was tested and what was not. Nothing here runs on a real phone before he installs it.

## Layout

- `app/` — Expo app (Android + website). Screens in `src/app`, shared controls in `src/ui`, data and maths in
  `src/lib/store.ts`, bundled content in `src/data`.
- `app/src/lib/replay.ts` — the price source: India time and NSE hours, seasons, the sample season, and the
  price, graph and marker maths. `provider.ts` turns the clock into words.
- `backend/` — Cloudflare Worker + D1: plays the season for everyone, holds league portfolios and the
  leaderboard, and serves the website. The whole server is `src/index.ts`. Tables create themselves on first use.
- `tests/` — `replay.test.ts` checks the replay maths (`node --experimental-strip-types tests/replay.test.ts`);
  `e2e.js` drives the web build against a local server with made-up prices.
- `replay.ts`, `provider.ts`, `rules.ts`, `types.ts` and `data/stocks.ts` are bundled by the server too: no
  React Native imports in them.

## Before pushing an app change

```bash
cd app && npx tsc --noEmit                                         # types
CI=1 npx expo export --platform android --output-dir /tmp/out      # proves the native bundle compiles
cd ../backend && npx tsc --noEmit
cd .. && node --experimental-strip-types tests/replay.test.ts      # the replay maths
cd tests && ./run-e2e.sh                                           # drives the app in a browser
```

## Conventions

- **No live or recent prices, ever.** SEBI bars live prices for virtual trading and sets a 30-day lag for
  education. Little Bulls only replays old history. Do not add a live price feed.
- **The period stays hidden until the season ends.** No dates on graphs, no market cap in rupees, no real
  headlines. Every price is multiplied by a secret number per stock (`SEASON_SALT`); percentages and ratios
  such as P/E are unchanged. The server sends the reveal only once the season is over.
- **This repo is public.** Real season data must never be committed: anyone could read which period is playing.
  Nor may exchange data be committed without a licence that allows it (`docs/data.md`).
- **Sample seasons say so.** While prices are made up, the app shows "Sample season" on screen. Never present
  made-up prices as real history.
- **No prizes, no entry fees, nothing worth money.** Badges, ranks and trophies only. Paid contests with
  winnings are what SEBI acted against.
- **Scores reward learning and spreading risk, never trading often.** A board must not rank on profit alone.
- **Children use this.** No photos, no email addresses, no chat between players. Leaderboards show a nickname
  or first name and last initial only. India's privacy law needs a parent's consent for anyone under 18. Do not
  add anything that collects more without asking Sudhi first.
- **Local-first.** The app works with no account. Prices need the server; lessons and flashcards do not.
- **Expo APIs change between SDK versions.** Check the installed package's `.d.ts` in `node_modules` before
  using an Expo API; do not write it from memory.
- **Every pressable has an `accessibilityLabel`.** The end-to-end test finds controls by label, and screen
  readers need it.
- **Colours come from `src/lib/theme.ts`** and are read at render time (`C.accent`, with `C.onAccent` for
  anything drawn on it), so the colour picker and dark mode work. Do not copy them into module-level constants
  or `StyleSheet.create`. Text sizes go through `Txt` (or multiply by `T.scale`) so Large text works.
- **No `Alert.alert`.** Use the promise-based dialogs in `src/ui/overlay.tsx`; they also work in the browser test.
- **Money is in rupees with Indian grouping** (`₹1,23,456`; lakh and crore in words). Use `money()` from
  `lib/format.ts`; do not build the string by hand.
- **Use the finance term people can look up**, with the plain meaning beside it: "Beta", "Market cap", "P/E".
- **"Level" means a group of lessons; the ladder (Rookie to Tycoon) is "Rank".** Do not mix the two words.
- **Plain words in the interface.** Lessons are pitched at ages 12 to 14: proper terms, each explained once, and
  real companies as examples.
- **Bundled images get numeric file names.** Android merges asset names that differ only in punctuation or case.
- **Secrets never go in the repo:** `SEASON_SALT`, tokens, signing keys, `.dev.vars`.
- **Changing the server's tables:** add columns with a guarded `ALTER TABLE`; never drop or rename what is there.
- **TEMPORARY: Settings → "Reset this device"** is still there from the Bermuda demo. Remove it before launch.

## Still carried over from the Bermuda app (to be replaced)

- Teacher area (`/teacher`, `/teacher-class`), schools and classes: friends leagues will replace them. The
  Class tab and the school step of sign-up are switched off meanwhile.
- Lessons, quizzes and the glossary still teach the US market. They are to be rewritten for India.
- `tests/e2e.js` and `tests/simulate.js` still expect the Bermuda app and fail until they are rewritten.

## Limits of a Claude session

- An Android APK cannot be built inside the session. GitHub Actions builds it.
- Action artifacts cannot be downloaded from the session; release assets can, which is why the workflow attaches
  the APK to a release.
- `gh` works for REST (`gh api repos/...`, `gh run view`, `gh run watch`) but GraphQL-backed commands fail.
- The Cloudflare connector can create and query D1 databases but cannot deploy a Worker. Sudhi connects the
  Worker to this repo from the Cloudflare dashboard (README, "The server").
