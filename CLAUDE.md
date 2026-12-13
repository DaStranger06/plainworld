# Sekai

Static site (Astro 7) that publishes plain-English news explainers and beginner "basics" guides.

- Content lives in `src/content/news/*.md` and `src/content/basics/*.md`. The schema is in `src/content.config.ts`.
- Daily publishing routine and editorial rules: **read `AUTOPILOT.md` before writing any content.**
- `npm run build` validates content (`scripts/validate-content.mjs`), builds, and indexes search (Pagefind). `npm run check:site` audits the built HTML.
- Site name, URL and categories: `src/site.config.ts`. Set the real domain with the `SITE_URL` env var.

## Always

- Plans, decisions, ideas, research and rewrites: use `sharp-thinking` without being asked (Siam's standing order).
- Change only what the task needs. Say how you will know it worked, then check that.
- **Any visual change:** `npm run build && npm run shoot`, then open the screenshots (phone and desktop, light and dark) and fix what looks wrong before merging. Pass paths to shoot only some pages: `npm run shoot -- /basics/`.
- Free tools only, with permissive licences. Never copy another site's design, text or images.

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
| All copy | `unslop`; scan: `python3 -I .claude/skills/unslop/scripts/banned_phrase_scan.py <file>` |
| Cited links support their claims | `source-audit` |
| Find outdated rules in CLAUDE.md, AUTOPILOT.md and these skills | `/claude-api prompt-audit` (built into Claude Code, so not copied here). It proposes a diff; apply only the hunks Siam approves. |

If skills disagree: Siam's rules first, then the existing design tokens, then `impeccable`, then `hallmark`.
