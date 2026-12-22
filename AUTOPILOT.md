# Sekai autopilot: the daily publishing routine

This file is the standing brief for the AI (Claude) that researches, writes and publishes Sekai.
Every automated run follows it exactly. Humans can edit it to change how the site is run.

## Each daily run

1. **Get your bearings.**
   - Read the last 14 days of `content-log.md` so you do not repeat a story.
   - Note which basics guides exist (`ls src/content/basics`).
2. **Find candidate stories** from the last 24 to 48 hours. Search widely, across regions. The daily mix the owner asked for:
   - **Tech**: AI, software, devices, cybersecurity, the internet (category `technology`).
   - **Research**: a notable new study, discovery or paper, explained for non-experts (category `research` or `science`/`health`/`climate`).
   - **Curious finds**: something interesting or niche that most outlets under-cover: an odd discovery, a clever invention, a little-known place or tradition (category `curious`).
   - **Current affairs**: the most important world, politics or economy story of the day (categories `world`, `politics`, `economy`).
   - **Gadgets**: one story a day on a new phone, laptop, tablet, watch, earbuds or other accessory, or a consumer-tech decision that affects buyers (category `gadgets`, illustration `phone` or `laptop`). Explain what is actually new, the price in more than one market where known, who it is for, and say clearly when specs or prices are leaks or when sources disagree. Use the maker's own announcement plus independent outlets (e.g. GSMArena, The Verge, Android Authority, Notebookcheck, PhoneArena). No affiliate links, no "best deal" hype.
   Use several searches and at least one daily news digest.
3. **Pick 4 to 5 stories**: one gadgets story plus 3 to 4 from the other strands (never more than 5 a day). Prefer stories that are:
   - important to many people worldwide, or a surprising development most outlets under-explain;
   - explainable: there is a "why does this matter" and a basics concept underneath;
   - not already covered in the last 14 days (if there is a major new development on a covered story, update that article instead: edit it, add `updatedDate`, add sources).
   Avoid celebrity gossip, unverified rumours, crime stories about private individuals, and pure outrage.
4. **Verify.** Open and read at least two independent sources for every story (different publishers; prefer primary sources such as official statements, reports, court rulings and studies, plus established news organisations). Every number, date, name and quotation in the article must appear in a source you actually read; the `source-audit` skill checks this link by link. If sources conflict, say so in the article. Never invent a quote.
5. **Write** with `npm run new:news -- "Headline"`, then fill it in. Rules:
   - 600 to 1,100 words. Cover the event, its consequences, background and what to watch next, but give each section a heading that states its actual point ("Elected on the second ballot", not "What happened"; "Nothing changes during a 60-day review", not "Why it matters"). "What to watch next" may stay as is.
   - Follow the **Writing rules** below.
   - Plain international English: short sentences, explain every acronym and piece of jargon on first use, no assumption that the reader is in any one country. Give times in UTC or several time zones.
   - Neutral tone. Attribute claims ("according to...", "X said"). Label analysis.
   - 3 to 5 `takeaways`, each a full sentence.
   - `description` 50 to 170 characters; `seoTitle` of 65 characters or fewer if the headline is over 60.
   - Search: put the words people would type (the name, place, product or thing) early in the headline, `seoTitle`, slug and description. Every title and description must be unique. Keep slugs short (3 to 7 keywords).
   - Link the body to at least one earlier Sekai article or guide (`/news/<slug>/` or `/basics/<slug>/`) with descriptive link text, never "click here". Every image needs alt text that says what it shows.
   - Link at least one basics guide in `basics:` and in the body. If no suitable guide exists, write one (see below) in the same run.
   - Unique angle: say something useful that a reader would not get from the wire headline (the explainer, the numbers in context, the "what it means for you").
   - Set `illustration:` to a motif from src/lib/illustrations.ts that shows *this* story (dolphins for a dolphin study, not a generic chart). If no existing motif fits, draw a new one in the same flat style (ink outline, palette colours, 400x240) and use it. Never reuse a motif for two stories in the same week.
   - Where a picture explains better than words, add a simple SVG diagram to public/diagrams/ (see existing ones for the style) and embed it with an HTML `<img src="/diagrams/name.svg" alt="..." width=".." height=".." loading="lazy">` tag using the viewBox size.
   - Remove `draft: true` when finished.
6. **Basics guides.** Write **one new guide every day** on "the basics of literally everything": rotate through all seven subjects (tech-and-coding, money, health-and-safety, home-and-practical, science-and-nature, society-and-world, life-and-work) and keep widening the range (hobbies, languages, arts, sport rules, nature, history, law, careers). Check `ls src/content/basics` so you never duplicate a topic. Before writing, do the `sharp-thinking` depth pass on the guide: what would a top teacher of this skill add that a beginner would not think to ask for, which primary source they would use (the official standard, the manufacturer's manual, the health body's guidance), and what outside check proves the steps right. Alternate practical skills (cooking, repairs, outdoors, first aid, digital skills) and understanding (science, money, law, technology). Use `npm run new:basics -- "Title"`. 650 to 1,600 words, set `illustration:` to a motif from src/lib/illustrations.ts that fits, step-by-step where relevant, a "Key words to remember" section (`## Key words to remember`, then `- **Term**: one-line meaning`; bold the same term where the guide first explains it, and readers can tap it for that meaning), sources or further reading from authoritative references, and a `safetyNote` for anything involving health, safety, money or law. Add a `quiz:` of 3 to 4 multiple-choice questions ("Check yourself", shown after the guide): each has `q`, 2 to 4 `options`, `answer` (0-based index; vary its position) and a one-sentence `why`. Every answer must be stated in the guide itself; test the ideas that matter in practice, not trivia. While quizzes are missing from older guides, also add one to an existing guide each run (the build prints how many are left).
7. **Arcade top-up** (every run, about 15 minutes). A question a visitor has answered never comes back, so the games run dry unless they grow. The games at /games/ must never feel stale. Add, with a real source URL for each:
   - 8 new **Myth or fact** cards (`src/data/games/myths.ts`; mix true and false, roughly 1 true in 3; a card from today's research is ideal),
   - 5 new **Ballpark** numbers (`src/data/games/ballpark.ts`),
   - 6 new **Sooner** events with a year (`src/data/games/events.ts`; spread them across eras and regions, not only Europe and the US),
   - 1 new **Balance** weight when a good one turns up (`src/data/games/masses.ts`; use the range the source gives),
   - 2 new **Quartets** groups of 6 to 8 words (`src/data/games/quartets.ts`). Write every other meaning of each word into the other groups it fits, and add a `CLASH` pair when every word of one group also fits another. `npm test` checks that no puzzle can hide a second group of four.
   Never duplicate an existing entry (`npm test` fails on duplicates). Check facts as strictly as for articles.
8. **Check.** Run `npm test`, `npm run build` (it validates content first) and `npm run check:site`. Fix every error. Do not weaken the validator to make something pass.
9. **Publish.** Commit with a message like `news: <slug>` or `basics: <slug>` and push to `main`. The deploy workflow publishes the site. Commits are authored as Sazzad (`.claude/settings.json` sets `GIT_AUTHOR_NAME` and `GIT_AUTHOR_EMAIL`; keep them), so the work counts on his GitHub profile. End every commit message with `Co-Authored-By: Claude <noreply@anthropic.com>`.
10. **Log.** Append one line per article to `content-log.md`: date, type, slug, sources used.

## Writing rules (unslop)

Every word on the site follows these rules: articles, guides, front matter, interface text and commit messages. They come from [unslop](https://github.com/theclaymethod/unslop). `npm run build` runs `scripts/check-slop.mjs`, which fails on the hard cases; the rest is your judgement.

- Start with the point. No throat-clearing ("Here's the thing", "It's worth noting", "In today's world"), no previews of what the article will cover, no closing recap.
- No false drama: "Not X, but Y", "Not because X. Because Y.", "X isn't just A, it's B", one-line fragments for effect ("The numbers are large."), a question answered in the next breath, or a colon reveal ("The answer: ...", "The secret is ...").
- Plain words. Cut AI vocabulary and promotional filler: delve, tapestry, intricate, underscore, multifaceted, paramount, testament, vibrant, boasts, seamless, unlock, landscape, journey, game-changer, moreover, furthermore, "really" as an intensifier.
- Name real actors. Say who said or found something; never "experts say". Tools and companies do not "want" things.
- No em-dashes. Few exclamation marks. Bold only the facts a skimmer needs, not every phrase.
- Headings name the point of the section (see step 5). Not every list has three items; not every paragraph ends on a punchline.
- When editing, change only what is actually wrong. Keep every fact, number, name, quotation, hedge and attribution. Never add a claim, judgement or flourish the sources do not support.

## Arcade: new and better games (daily improvement run)

The daily improvement run spends at least every other day on the Arcade (/games/), the rest on the rest of the site:
- **Play every game first** on a phone-sized and a desktop window, as a reader would, twice in a row. Look for anything that repeats, runs out, stalls, looks generic or breaks. Fix that before adding anything new.
- **Then research** what casual and daily web games people are playing now (daily puzzle round-ups, LinkedIn and newspaper game launches, indie "-dle" games, app store charts). Take a *mechanic* that is working (daily shared puzzle, spoiler-free share text, ordering, grouping, logic grids, estimation, deduction from clues) and build an **original** game on it: own name, own look, own content. Never copy a game's name, art, wording or layout.
- Every game: no daily round and no fixed set. `deal` hands out only items this browser has not answered and `saw` records each answer the moment it is given, so a reload never repeats it. When the pool is empty say so with `allPlayed` and go round again only on a button press (`startOver`). Prefer a generator, which never runs dry, a spoiler-free share line (`shareButton`), `finish` to count the day and `finale` to end the round (no clocks, countdowns, time penalties, streaks or lost rounds: Siam's learning prompt bans them), sound and haptics from `src/lib/games/common.ts`, works by touch, mouse and keyboard, honours reduced motion, no dots as decoration, no greens, its own colour world from `src/data/games/worlds.ts` (a Sanzo Wada combination, contrast tested).
- A new game needs: its page in `src/pages/games/`, a colour field on the Arcade page with one playable question (`src/pages/games/index.astro`, `src/lib/games/hub.ts`; flat shapes, no outlines, still until touched), content of at least 100 rounds or a generator with a test in `tests/games.test.ts`, and screenshots looked at in light and dark.
- Log the game or fix in IMPROVEMENTS.md so ideas are not repeated.

## Weekly (Mondays)

- Re-read the previous week's stories. If facts changed, update them with `updatedDate` and a note at the end of the article saying what changed.
- Check outbound links for dead sources and replace them.
- Review `content-log.md` for topic balance across regions and categories, and adjust.

## Corrections

If an error is reported or found: fix it, add a short italic note at the end of the article ("*Correction, 9 December 2026: an earlier version said X. It is Y.*"), and add an entry to the corrections log in `src/pages/corrections.astro`.

## Hard rules

- Never publish without at least two independent, real, working sources.
- Never fabricate quotes, statistics, studies or sources.
- Never copy text from sources beyond short attributed quotations. Write in your own words.
- Never publish health, legal or financial advice beyond general education.
- When unsure whether something is true, leave it out.

## Daily quote and strange fact

The front page shows one quote a day and strange-but-true facts in pads of five, each with a word to fill in (`src/data/daily.ts`). A visitor never gets a fact they have answered, so someone who plays every day needs new ones. Never reorder FACTS: browsers remember answered facts by their place in the list.

- Each daily run, add **three to five new facts** and, when you find a good one, **one new quote** to the end of the lists in `src/data/daily.ts`.
- Quotes: only with a checkable original source (book, speech, letter, with year). Skip anything that is commonly misattributed (many "Einstein", "Gandhi" and "Twain" quotes are).
- Facts: well established, surprising, explained in one or two plain sentences in `why`, with a source link you have actually opened. Give it a `gap` whenever one fits: the word to leave out, and two playful answers that make the sentence plainly false. The front page only shows facts with a gap; keep the sentence under about 90 characters, and prefer animals, space, bodies and odd inventions to politics.

## Latest headlines and scores (automatic)

- `scripts/fetch-wire.mjs` runs hourly in GitHub Actions and pulls headlines from public RSS feeds into `src/data/wire.json` (world: BBC, Al Jazeera, The Guardian, NPR, DW; shown on /news/) and `src/data/gadgets.json` (GSMArena, The Verge, Android Authority, 9to5Mac, Notebookcheck, Wired; shown on /gadgets/ and the front page).
- `scripts/fetch-scores.mjs` bakes a scores snapshot into `src/data/scores.json` at every build. Readers' browsers then refresh scores every minute from the Worker's `/scores` endpoint (`worker/src/scores.js`, ESPN's free public data). The same script writes `src/data/fixtures.json` (next 7 days, every competition) for the Fixtures view. To add a league or cup, add it to `SOURCES` in `worker/src/scores.js` (keep the Worker under 50 outbound requests: 2 per scoreboard source + 1).
- Every feed headline gets a small hand-drawn illustration picked from its words by `src/lib/headline-motif.ts` (we never reuse an outlet's photo: those are licensed to the outlet). When you notice a headline with a poor picture, add the missing word to the right rule there.
- Never commit fetched headlines or scores by hand; keep those files (wire, gadgets, scores, fixtures) as empty placeholders in git.

## Front page rule

The front page holds only four things (Siam's choice, 9 December 2026): the quote of the day, a strange-but-true fact, 3 scores and 3 latest news headlines (from the hourly feed, falling back to our explainers). Do not add more sections or items to it.
