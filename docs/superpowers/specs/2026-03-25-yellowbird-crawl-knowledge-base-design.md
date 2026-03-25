# YellowBird Competitive Crawl & Knowledge Base

**Date:** 2026-03-25
**Status:** Approved
**Purpose:** Crawl goyellowbird.com to build a competitive intelligence knowledge base that informs the ground-up EHSCN frontend rebuild

---

## Context

EHSCN is building a new frontend from scratch using Next.js. The current site lacks the informational/marketing layer that competitors like YellowBird have — mission, vision, testimonials, blog, resources, FAQs. From the stakeholder interview:

> "People go to our website and there's no information. Because there's no information, people can go to trust issues and go, it's not a relatable website."

YellowBird (goyellowbird.com) is the primary competitive reference. We need to capture their entire public site — content, structure, and visual patterns — to inform our own design decisions.

## Scope

- **In scope:** All public-facing pages on goyellowbird.com, existing EHSCN app screenshots for platform UX reference
- **Out of scope:** YellowBird's gated/authenticated pages, code extraction, any non-public content

## Approach

**Firecrawl API + Playwright** — two best-in-class tools, each doing what they're best at:

- **Firecrawl** handles route discovery (via `/map`) and content extraction (via `/crawl`) — sitemap parsing, JS rendering, clean markdown output, and full-page screenshots
- **Playwright** handles detailed visual capture — section-level screenshots with annotations for button placement, navigation layout, CTA positioning, etc.

## Pipeline

### Step 1 — Map the Site (Firecrawl /map)

Hit `goyellowbird.com` with Firecrawl's `/map` endpoint to discover every URL on the site.

- Uses sitemap + SERP + link crawling for comprehensive discovery
- Costs 1 credit
- Output: `knowledge-base/yellowbird/_sitemap.json`

**Command:**
```bash
# Via CLI
npx -y firecrawl-cli@latest map goyellowbird.com --limit 500

# Or via API (Node.js)
const firecrawl = new Firecrawl({ apiKey: process.env.FIRECRAWL_API_KEY });
const map = await firecrawl.map('https://goyellowbird.com', { limit: 500 });
```

**Review gate:** After mapping, review the URL list and prune duplicates, query-param variants, and non-content pages before proceeding to Step 2.

### Step 2 — Crawl All Pages (Firecrawl /crawl)

Feed discovered URLs into a crawl with `formats: ['markdown', 'screenshot']`.

- Returns cleaned markdown content + metadata + full-page screenshots per page
- Each page's content written to `knowledge-base/yellowbird/pages/<route>.md` with frontmatter
- Full-page screenshots saved to `knowledge-base/yellowbird/screenshots/full-page/`
- **Credit budget:** ~1 credit per page. Estimated 50-150 pages. Review the sitemap output from Step 1 before running.

**Command:**
```bash
npx -y firecrawl-cli@latest crawl goyellowbird.com --limit 200 --wait --progress \
  --format markdown,screenshot
```

**Failure handling:** If the crawl fails partway, use the crawl job ID to check status and retrieve partial results. Re-run with `--exclude-paths` to skip already-crawled routes.

**Frontmatter format:**
```markdown
---
url: https://goyellowbird.com/about
title: "About Us | YellowBird"
description: "meta description from page"
crawled: 2026-03-25
---

# Page Title
[cleaned markdown content]
```

**Route naming convention:** Nested routes use `--` as separator (e.g., `/services/ehs-staffing` → `services--ehs-staffing.md`)

### Step 3 — Section-Level Visual Capture (Playwright)

For key pages, use Playwright to take targeted screenshots of individual sections:

- Navigation bar
- Hero/banner sections
- CTA buttons and their positioning
- Content sections and layout patterns
- Forms and input patterns
- Footer structure

**Key pages for section breakdown (cap: 15 pages max):** Home, services (all sub-pages), about, pricing, contact. Additional pages only if they use a layout template not already captured.

Output: `knowledge-base/yellowbird/screenshots/sections/` with naming convention `<route>--<section>.png`

### Step 4 — Curated Analysis

AI-generated summaries using the crawled markdown + screenshots as input. Claude reads all pages and screenshots, then produces structured analysis documents:

**`SITE_ANALYSIS.md`** — organized by content type:
- **Navigation & IA:** how pages connect, menu structure, breadcrumbs
- **Messaging & Copy:** taglines, value props, tone of voice
- **CTAs & Conversion:** button text, placement, frequency
- **Social Proof:** testimonials, logos, case studies, stats
- **Content Strategy:** blog topics, resource types, FAQ themes
- **Visual Patterns:** layout templates, spacing, color usage, typography

**`ehscn-existing/PLATFORM_PATTERNS.md`** — reference from existing EHSCN app screenshots in the repo root (e.g., `admin-dashboard.png`, `client-dashboard.png`, `consultant-home.png`, etc.). These files are copied into `knowledge-base/ehscn-existing/screenshots/` for co-location.

**`knowledge-base/README.md`** — index explaining how to navigate and use the knowledge base

## Folder Structure

All paths relative to repo root (`/Users/damonbodine/EHSCN-Frontend/`).

```
knowledge-base/
├── yellowbird/
│   ├── _sitemap.json              # All discovered URLs from /map
│   ├── _crawl-metadata.json       # Crawl job info, date, credits used
│   ├── pages/                     # One .md per route (raw content dump)
│   │   ├── home.md
│   │   ├── about.md
│   │   ├── services.md
│   │   ├── services--ehs-staffing.md
│   │   ├── blog.md
│   │   ├── blog--post-slug.md
│   │   ├── pricing.md
│   │   ├── contact.md
│   │   └── ...
│   ├── screenshots/
│   │   ├── full-page/             # Full-page captures per route
│   │   │   ├── home.png
│   │   │   ├── about.png
│   │   │   └── ...
│   │   └── sections/              # Annotated section breakdowns
│   │       ├── home--hero.png
│   │       ├── home--nav.png
│   │       ├── home--cta-1.png
│   │       ├── home--footer.png
│   │       └── ...
│   └── SITE_ANALYSIS.md           # Curated summary by content type
├── ehscn-existing/
│   ├── screenshots/               # Existing EHSCN app screenshots
│   └── PLATFORM_PATTERNS.md       # Summary of existing app UX patterns
└── README.md                      # How to use this knowledge base
```

## Tools & Credentials

- **Firecrawl API Key:** stored in `/Users/damonbodine/EHSCN-Frontend/.env.local` as `FIRECRAWL_API_KEY`
- **Firecrawl CLI:** `npx -y firecrawl-cli@latest` (can also use `firecrawl login --api-key` for CLI auth)
- **Playwright:** available via MCP tools in the development environment
- **Stakeholder interview transcript:** `/Users/damonbodine/EHSCN -Admin/ehs_admin/stakeholderinterview`

## Tech Stack (New Frontend)

- **Framework:** Next.js (ground-up build)
- **Purpose:** Full platform — marketing/informational site + app (job posting, consultant matching, bidding, messaging, dashboards)
- **Approach:** Frontend-first — build the UI/UX layer, backend integration follows

## Storage Notes

- Screenshots (PNGs) will be committed to the repo. If the total exceeds ~50MB, consider Git LFS.
- Add `knowledge-base/` to `.gitignore` only if storage becomes a concern — for now, having it in the repo is more useful for collaboration.

## Future Work — Content Rewrite

After the knowledge base is complete, it serves as reference to write EHSCN's own original content:
- Repurposed messaging informed by YellowBird's structure
- Original copy tailored to EHSCN's brand and value proposition
- Content for every page identified in the site architecture

This phase is a separate effort that follows knowledge base completion.
