# EHSCN Knowledge Base

Competitive intelligence and design reference for the EHSCN platform rebuild.

## Structure

### `yellowbird/`
Complete crawl of goyellowbird.com (our primary competitor reference).

- **`pages/`** — Markdown content of every public page, with frontmatter metadata
- **`screenshots/full-page/`** — Full-page captures of every crawled page
- **`screenshots/sections/`** — Section-level captures of key pages (nav, hero, CTAs, footer, etc.)
- **`SITE_ANALYSIS.md`** — Curated analysis organized by content type
- **`_sitemap.json`** — All discovered URLs

### `ehscn-existing/`
Reference from the current EHSCN Angular app.

- **`screenshots/`** — App screenshots (client, consultant, admin views)
- **`PLATFORM_PATTERNS.md`** — Analysis of existing UX patterns

## How to Use

1. Start with `yellowbird/SITE_ANALYSIS.md` for the high-level competitive picture
2. Reference individual pages in `yellowbird/pages/` for specific content/copy
3. Check `yellowbird/screenshots/sections/` for visual layout reference
4. Compare against `ehscn-existing/PLATFORM_PATTERNS.md` for what to keep vs. change

## Stats

- **YellowBird pages crawled:** 74
- **Full-page screenshots:** 74
- **Section-level screenshots:** 51 (across 13 key pages)
- **Existing EHSCN screenshots:** 14
- **Crawl date:** 2026-03-25
