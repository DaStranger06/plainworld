# Sekai

**[dastranger06.github.io/plainworld](https://dastranger06.github.io/plainworld/)**

World news in plain English, with each story paired with beginner guides to the basics behind it, from how impeachment works to how to compost at home.

<a href="https://dastranger06.github.io/plainworld/"><img src=".github/readme/sekai.jpg" width="100%" alt="The Sekai homepage: a night landscape with a quote, the 世界 mark and a 'Strange but true' card"></a>

## What's on it

- **[News](https://dastranger06.github.io/plainworld/news/)**: explainers that say what happened, why it matters and what nobody knows yet. Every story cites at least two publishers.
- **[Basics](https://dastranger06.github.io/plainworld/basics/)**: beginner guides across seven subjects, with key words you can tap and, on most, a short quiz.
- **[Arcade](https://dastranger06.github.io/plainworld/games/)**: small daily games.
- **[Tea room](https://dastranger06.github.io/plainworld/hangout/)**: a late-night room you share with whoever else is awake.

A new explainer and a new guide go up every day.

## How it's built

- **Astro** static site on GitHub Pages: no server and no database. Search runs in the browser (Pagefind).
- **A quality gate before anything publishes.** `scripts/validate-content.mjs` blocks a story with fewer than two independent sources, missing key points, broken links, or text too close to something already on the site. `scripts/check-slop.mjs` rejects stock AI phrasing. `scripts/check-site.mjs` audits the built HTML.
- **Daily automation.** A scheduled Claude session follows [AUTOPILOT.md](AUTOPILOT.md) to research, write, check and publish. GitHub Actions build and deploy on every push, and pull fresh headlines every hour.
- **Built for readers:** SEO and structured data, RSS, dark mode, keyboard focus, reduced-motion support and print styles.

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
```
