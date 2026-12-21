# Sekai

**[dastranger06.github.io/plainworld](https://dastranger06.github.io/plainworld/)**

The news and the ideas behind it in plain English, on a calm site built to help you remember what you read.

<a href="https://dastranger06.github.io/plainworld/"><img src=".github/readme/sekai.jpg" width="100%" alt="The Sekai homepage: a night landscape with a quote, the 世界 mark and a 'Strange but true' card"></a>

Sekai is for people who skim, forget what they read, or feel worn out by the news. It is written for readers in any country, including people reading in a second language. There is no account to make.

## Learn something and keep it

<a href="https://dastranger06.github.io/plainworld/#today"><img src=".github/readme/todays-three.jpg" width="100%" alt="Today's three on the homepage: a story's key points, the idea behind it, and one question to answer from memory"></a>

- **[Today's three](https://dastranger06.github.io/plainworld/#today)**: one story, the idea behind it and one question from memory. It takes about five minutes, then says "Done for today".
- **[Cheat Codes](https://dastranger06.github.io/plainworld/basics/)**: beginner guides to almost anything, from how impeachment works to composting at home. Each opens with its main points in three short lines.
- **[The Pulse](https://dastranger06.github.io/plainworld/news/)**: news explainers that say what happened, why it matters and what nobody knows yet. Every story cites at least two publishers.
- **[Stash](https://dastranger06.github.io/plainworld/saved/)**: ideas you learned come back as quick questions after 1, 3, 7, 21 and 60 days, five a day at most. You answer first, then check. "I don't know yet" is always an option.

[How Sekai helps you learn](https://dastranger06.github.io/plainworld/learn/) links the research behind these choices.

## Slow down

<a href="https://dastranger06.github.io/plainworld/calm/"><img src=".github/readme/hideout.jpg" width="100%" alt="Hideout's Cozy room at night: an armchair, a wood stove, rain on the window and a sleeping cat, with tabs for seven other rooms"></a>

- **[Hideout](https://dastranger06.github.io/plainworld/calm/)**: eight painted rooms with sounds you can mix, a focus timer, and a "Calm down now" button that starts five minutes of slow breathing.
- **[Night Owl](https://dastranger06.github.io/plainworld/hangout/)**: a late-night jazz café you share with whoever else is awake. There is no chat.
- **[Arcade](https://dastranger06.github.io/plainworld/games/)**: eight small games, with a new shared puzzle every day.

## What it won't do

- No infinite scroll, autoplaying next story, push alerts or leaderboards.
- No streaks to break. Missing a day changes nothing.
- No ads. Your answers, notes and progress stay in your browser, and you can export or delete your learning data from Stash.

## How it's built

- **Astro** static site on GitHub Pages: search runs in the browser (Pagefind). One small Cloudflare Worker handles live scores, AI answers on the Ask page and the shared café.
- **A quality gate before anything publishes.** `scripts/validate-content.mjs` blocks a story with fewer than two independent sources, missing key points, broken links, or text too close to something already on the site. `scripts/check-slop.mjs` rejects stock AI phrasing. `scripts/check-site.mjs` audits the built HTML.
- **Daily automation.** A scheduled Claude session follows [AUTOPILOT.md](AUTOPILOT.md) to research, write, check and publish. GitHub Actions build and deploy on every push, and pull fresh headlines every hour.
- **On every page:** SEO and structured data, RSS, dark mode, keyboard focus, reduced-motion support and print styles.

I set the direction and the standards; a scheduled Claude session does most of the daily writing and code. The [editorial policy](https://dastranger06.github.io/plainworld/editorial-policy/) says so on the site.

## Run it locally

```bash
npm install
npm run dev              # preview at http://localhost:4321
npm run new:news -- "Headline"     # start a news explainer (draft)
npm run new:basics -- "Title"      # start a basics guide (draft)
npm run validate         # content checks only
npm test                 # unit tests
npm run build            # validate, build and index into dist/
npm run check:site       # audit the built site
npm run shoot            # screenshots: phone and desktop, light and dark (needs Playwright)
```
