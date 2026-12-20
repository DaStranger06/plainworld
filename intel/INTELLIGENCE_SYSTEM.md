# How Sekai's research and improvement loop works

Siam's standing order (2026-12-14, "Sekai: continuous intelligence, research and evolution system"): Claude owns Sekai's research, strategy and improvement. Don't wait to be told what to research or fix. Research, decide, build, test in a browser, record. Never claim research, monitoring, tests or metrics that did not happen.

## What actually runs (checked 2026-12-19)

| Rhythm | Mechanism | What it does |
|---|---|---|
| Daily | Scheduled task "Plainworld daily posts" (claude.ai, 05:13 UTC) | Publishes news and guides per `AUTOPILOT.md`. |
| Daily | Scheduled task "Plainworld daily improvement" (claude.ai, 14:41 UTC) | Reads this folder and `IMPROVEMENTS.md`, picks one item from `PRODUCT_ROADMAP.md` "Act now", builds it, shoots screenshots, logs it. |
| Weekly / monthly | Not scheduled yet. Until one exists, the first improvement run of each week does the weekly review (below), and the first of each month redoes the roadmap. | |
| Between runs | Nothing. Claude does not watch the internet when no session is running. | |

Both scheduled tasks stop when Siam's usage limit runs out (they were dark from 14 to 19 December 2026). That is a quota gap, not a bug.

## The files

| File | Holds | Don't put here |
|---|---|---|
| `TREND_RADAR.md` | What is happening now that could matter, with date and source | Things we already built |
| (off repo) `D:\Claude\sekai-private\RESEARCH_ARCHIVE.md` on Siam's PC | Every source Siam sent, with a verdict. Never commit it: the repo is public. Put only conclusions here | Long summaries |
| `DESIGN_KNOWLEDGE.md` | Design and interaction principles that held up, references and why they work | Tool names (go to TECHNOLOGY_RADAR) |
| `GAME_RESEARCH.md` | Game mechanics, why they work, Sekai ideas | |
| `TECHNOLOGY_RADAR.md` | Libraries, skills, tools: adopt / trial / hold / reject, with licence | |
| `PRODUCT_ROADMAP.md` | Prioritised work: Act now, Experiment, Monitor, Reject | |
| `LESSONS_LEARNED.md` | Siam's corrections and the principle behind each, plus our own mistakes | One-off instructions |
| `../IMPROVEMENTS.md` | The experiment and decision log: shipped, proposed, rejected | (kept where it is; the daily run already reads it) |

Every research entry carries: date found, source URL, what it is, evidence, why it matters, Sekai use, priority, status (idea / testing / shipped / rejected). Never mark something shipped unless it is live.

## Loop for each improvement

1. Name the problem or opportunity in one line.
2. Look at real examples and pull out the principle, not the look.
3. Design a Sekai-specific version (run `antialgorithm` when the creative choice is open).
4. Build it on a branch, `npm run build && npm run shoot`, check phone, tablet and desktop, light and dark, and reduced motion.
5. Judge it as a viewer, a design critic and an engineer. Fix, shoot again.
6. Merge when the build and checks pass (Siam, 2026-12-10: "merge on your own from now"). Post the live link.
7. Log it in `IMPROVEMENTS.md`, move the roadmap item, add any lesson here.

Ask Siam first for anything that changes Sekai's identity, costs money, collects data, or removes something visitors already use.

## Weekly review (first improvement run each week)

Look at gaming, interactive web, design, education and tech news from the last 7 days. Add at most five real entries to `TREND_RADAR.md`, re-sort the roadmap, and drop radar entries older than 60 days that never moved.
