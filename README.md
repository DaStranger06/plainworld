# Plainworld

The news, and the basics behind it, explained plainly. A fast static website that publishes plain-English current affairs explainers, each paired with beginner guides to the ideas underneath.

## What's in the box

- **Astro 7** static site: no server, no database, very fast, cheap or free to host.
- **SEO**: per-page titles, descriptions and canonicals; Open Graph and Twitter cards with an auto-generated social image for every article; JSON-LD structured data (NewsArticle, Article, BreadcrumbList, Organization, WebSite with search); XML sitemap with last-modified dates; a Google News sitemap; robots.txt; RSS feeds for news and basics.
- **Reader features**: site search (Pagefind, runs in the browser), topic pages, categories, related stories, "start with the basics" links, table of contents, dark mode, print styles.
- **Accessibility**: semantic HTML, skip link, visible focus, single H1 per page, labelled navigation, good contrast, reduced-motion support.
- **Trust pages**: about, editorial policy (including AI disclosure), corrections, contact, privacy.
- **Quality gate**: `scripts/validate-content.mjs` blocks publishing if a news story has fewer than two sources from different publishers, missing key points, a bad title or description, broken internal links, or text too similar to anything already on the site. `scripts/check-site.mjs` audits the built HTML.
- **Automation**: `AUTOPILOT.md` is the daily brief for the AI editor. `.github/workflows/deploy.yml` builds and deploys on every push and daily. `.github/workflows/autopilot.yml` can run the routine on GitHub using an Anthropic API key (optional).

## Commands

```bash
npm install
npm run dev              # local preview at http://localhost:4321
npm run new:news -- "Headline"     # scaffold a news explainer (draft)
npm run new:basics -- "Title"      # scaffold a basics guide (draft)
npm run validate         # content checks only
npm run build            # validate + build + search index into dist/
npm run check:site       # audit the built site
```

## Going live (one-time setup)

1. Create a GitHub repository and push this folder to `main`.
2. In the repository: Settings > Pages > Source: **GitHub Actions**.
3. Buy a domain, point it at GitHub Pages, and set a repository variable `SITE_URL` (e.g. `https://example.com`). Update `src/site.config.ts` (name, email) to match.
4. Submit `https://<domain>/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools. Apply to Google News Publisher Center if desired.
5. Turn on daily posting: either a scheduled Claude task that follows `AUTOPILOT.md`, or set the `ANTHROPIC_API_KEY` secret and `AUTOPILOT_ENABLED=true` variable to use the GitHub workflow.
