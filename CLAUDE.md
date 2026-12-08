# Plainworld

Static site (Astro 7) that publishes plain-English news explainers and beginner "basics" guides.

- Content lives in `src/content/news/*.md` and `src/content/basics/*.md`. The schema is in `src/content.config.ts`.
- Daily publishing routine and editorial rules: **read `AUTOPILOT.md` before writing any content.**
- `npm run build` validates content (`scripts/validate-content.mjs`), builds, and indexes search (Pagefind). `npm run check:site` audits the built HTML.
- Site name, URL and categories: `src/site.config.ts`. Set the real domain with the `SITE_URL` env var.
