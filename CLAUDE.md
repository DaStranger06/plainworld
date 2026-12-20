# Sekai

Static site (Astro 7) that publishes plain-English news explainers and beginner "basics" guides.

- Content lives in `src/content/news/*.md` and `src/content/basics/*.md`. The schema is in `src/content.config.ts`.
- Daily publishing routine and editorial rules: **read `AUTOPILOT.md` before writing any content.**
- `npm run build` validates content (`scripts/validate-content.mjs`), builds, and indexes search (Pagefind). `npm run check:site` audits the built HTML.
- Site name, URL and categories: `src/site.config.ts`. Set the real domain with the `SITE_URL` env var.

## Always

- Plans, decisions, ideas, research and rewrites: use `sharp-thinking` without being asked (Siam's standing order). For any big task, start with its depth pass and end with an outside check, never Claude grading its own work.
- Change only what the task needs. Say how you will know it worked, then check that.
- **Any visual change:** `npm run build && npm run shoot`, then open the screenshots (phone and desktop, light and dark) and fix what looks wrong before merging. Pass paths to shoot only some pages: `npm run shoot -- /basics/`.
- Free tools only, with permissive licences. Never copy another site's design, text or images.
- **Research and improvement:** Claude owns Sekai's research and improvement (Siam, 2026-12-14). Before any design, feature or improvement task, read `intel/INTELLIGENCE_SYSTEM.md`, then `intel/LESSONS_LEARNED.md` and the top of `intel/PRODUCT_ROADMAP.md`. After the task, update the file it touched. Never record research, tests or results that did not happen.

## Skills (in `.claude/skills/`, loaded automatically)

Vetted copies; each folder has its licence and source. One skill owns each job, so they do not argue:

| Job | Skill |
|---|---|
| Review, polish or redesign an existing page | `impeccable` (guides only; its helper program is left out on purpose) |
| A brand-new page or section, and the slop lint | `hallmark`; lint: `node .claude/skills/hallmark/scripts/sloplint.mjs <file>` |
| Motion and interaction detail | `animate`, `choreograph`, `emil-design-eng`; check with `/review-animations` |
| Final checks in a real browser | `design-qa`, `break-ui`, `fix-layout-shift` |
| Diagrams and line figures for guides | `diagram-design`, `hairline-create`, `hairline-adopt` |
| UX rule lookup, font pairings, pre-delivery checklist | `ui-ux-pro-max` (`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux`); ignore its stock palettes |
| Several layout options side by side before choosing | `prototype` (UI branch, `?variant=` on the real page) |
| Painted scenes and generative art (watercolour washes, page art) | `algorithmic-art` (vanilla canvas, not p5: p5 is LGPL), `canvas-design` for static pieces |
| Speed, search and AI answers | `core-web-vitals`, `seo`, `schema-markup`, `aeo` |
| Current HTML/CSS/JS patterns before writing front-end code (dialogs, popovers, view transitions, scroll animation, forms) | `modern-web-guidance` (local Google Chrome guides; open its `INDEX.md`) |
| Open creative choices (layout, names, game ideas, art direction) | `antialgorithm` (installed on Siam's PC, not vendored) |
| All copy | `unslop` then, for guides and explainers, `structural-humanizer` (PC only); scan: `python3 -I .claude/skills/unslop/scripts/banned_phrase_scan.py <file>` |
| Cited links support their claims | `source-audit` |
| Find your way around the code (where is X, what calls Y, what breaks if I change Z) | `graphify`; see "Code map" below |
| Find outdated rules in CLAUDE.md, AUTOPILOT.md and these skills | `/claude-api prompt-audit` (built into Claude Code, so not copied here). It proposes a diff; apply only the hunks Siam approves. |

If skills disagree: Siam's rules first, then the existing design tokens, then `impeccable`, then `hallmark`.

## Code map (graphify)

Saves tokens on code work: ask the map, then read only the lines it points to.

- Before exploring code, build or refresh the map: `uvx --from graphifyy==0.9.129 graphify update .` (about 6 seconds, no AI, no key). It writes `graphify-out/`, which git ignores. `.graphifyignore` keeps out skills, articles and sound files.
- Exact lookups: `graphify def NAME`, `graphify callers NAME`, `graphify importers FILE`, `graphify outline FILE`. Broad questions: `graphify query "<question>" --budget 1500`. Prefix each with `uvx --from graphifyy==0.9.129` if `graphify` is not installed.
- Run `graphify update .` again after changing code. Do not run the full `/graphify` pipeline: it sends docs to subagents and costs tokens.
- Skip it for content-only work (posts, guides): read those files directly.
