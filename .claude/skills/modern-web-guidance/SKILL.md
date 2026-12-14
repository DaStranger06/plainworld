---
name: modern-web-guidance
description: Look up current, Baseline-aware HTML, CSS and browser JS patterns (dialogs, popovers, view transitions, scroll-driven animation, forms, dark mode, CWV, accessibility) before writing or changing front-end code, so the code isn't outdated. Local guides, no network.
---

# Modern Web Guidance (local copy)

Google Chrome's guides to current web platform practice, copied into this repo. Read the matching guide **before** you write or change HTML, CSS or client-side JS on the site, then follow it. Skip it for content-only work, scripts, CI and build config.

This copy works offline. Do **not** run `npx modern-web-guidance`: it downloads the newest package every time, unpinned. Read the files here instead.

## 1. Find the guide

Open `INDEX.md` (one line per guide, grouped by category) and pick the guides that match the task. Or search the guides:

```sh
grep -ril "<2-3 words, e.g. light dismiss>" .claude/skills/modern-web-guidance/guides | head
```

Search for the UI pattern or platform feature ("confirm dialog", "scroll entry animation", "theme toggle"), not for page or component names from Sekai.

## 2. Read it

Read `guides/<category>/<id>.md` in full. Also read the broad guide for the discipline when it applies: `css/css.md`, `html/html.md`, `js/js.md`, `accessibility/accessibility.md`, `performance/performance.md`, `forms/forms.md`, `visual-design/color.md`.

Inside the guides, a line such as `npx -y modern-web-guidance@latest retrieve "animate-element-entry-exit"` means: read `guides/*/animate-element-entry-exit.md`.

## 3. Apply and check

- Features that are Baseline "widely available" need no fallback. For anything newer, use the fallback the guide gives.
- The guides are vanilla HTML/CSS/JS. Sekai is Astro, which outputs plain HTML, so most code applies as written. Keep `:root` and `@starting-style` rules top-level.
- Guides that load a polyfill from unpkg, esm.sh or jsDelivr: install the package from npm and import it instead. Never add a third-party script tag.
- Sekai's own rules still win: Siam's rules, then the design tokens in `src/styles/`, then this guide. It decides *how* to build a pattern, not *what* the page should look like.
- Before claiming done, compare your code with the guide once more, then follow the visual-change rule in CLAUDE.md (`npm run build && npm run shoot`).

## Updating

Source: https://github.com/GoogleChrome/modern-web-guidance (Apache-2.0). See `SOURCE.txt`. To update, copy `skills/modern-web-guidance/guides/` from a newer commit, read the diff, and regenerate `INDEX.md`.
