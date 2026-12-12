# Plainworld

Static site (Astro 7) that publishes plain-English news explainers and beginner "basics" guides.

- Content lives in `src/content/news/*.md` and `src/content/basics/*.md`. The schema is in `src/content.config.ts`.
- Daily publishing routine and editorial rules: **read `AUTOPILOT.md` before writing any content.**
- `npm run build` validates content (`scripts/validate-content.mjs`), builds, and indexes search (Pagefind). `npm run check:site` audits the built HTML.
- Site name, URL and categories: `src/site.config.ts`. Set the real domain with the `SITE_URL` env var.

## Design and writing skills (in `.claude/skills/`, loaded automatically)

Vendored copies; update by re-copying from the source repo.

| Skill | Source | Use it for |
|---|---|---|
| `hallmark` | github.com/Nutlope/hallmark (MIT) | New pages and sections. On an existing page only via `/hallmark redesign <path>` or `/hallmark audit <path>`. Lint: `node .claude/skills/hallmark/scripts/sloplint.mjs <file>`. Its `imagegen.mjs` needs `TOGETHER_API_KEY` (not set). |
| `astryx` | github.com/meta/astryx (MIT) | Meta's React design system. This site is Astro, not React, so keep the current stack; use it only for a new React app/widget. CLI: `npx @astryxdesign/cli`. |
| `hairline-create`, `hairline-adopt` | github.com/lucasmarkes/hairline (MIT) | Isometric line figures that react to the pointer, as single HTML files. Good for guide illustrations. |
| `unslop` | github.com/theclaymethod/unslop (MIT) | All copy. Scanner: `python3 -I .claude/skills/unslop/scripts/banned_phrase_scan.py <file>`. |
| `21st` MCP | 21st.dev (`.mcp.json`) | React/Tailwind component search. Needs `API_KEY_21ST` in the environment; without it the server fails to connect and nothing else breaks. |
