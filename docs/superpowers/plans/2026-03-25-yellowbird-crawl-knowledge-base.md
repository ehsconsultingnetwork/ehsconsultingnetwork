# YellowBird Crawl & Knowledge Base — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Crawl goyellowbird.com exhaustively and build a structured knowledge base of content, screenshots, and competitive analysis to inform the EHSCN platform rebuild.

**Architecture:** Firecrawl API discovers and extracts all public page content + full-page screenshots. Playwright MCP captures section-level visual breakdowns. Results are organized into a `knowledge-base/` directory with raw content per route, screenshots, and curated analysis documents.

**Tech Stack:** Firecrawl API (map + crawl), Playwright MCP (screenshots), Node.js (processing script)

**Spec:** `docs/superpowers/specs/2026-03-25-yellowbird-crawl-knowledge-base-design.md`

---

## File Structure

```
knowledge-base/
├── yellowbird/
│   ├── _sitemap.json                    # Output of Firecrawl /map
│   ├── _crawl-metadata.json             # Crawl job metadata
│   ├── pages/                           # One .md per route
│   │   └── <route>.md                   # Frontmatter + markdown content
│   ├── screenshots/
│   │   ├── full-page/                   # Firecrawl full-page captures
│   │   │   └── <route>.png
│   │   └── sections/                    # Playwright section captures
│   │       └── <route>--<section>.png
│   └── SITE_ANALYSIS.md                 # Curated competitive analysis
├── ehscn-existing/
│   ├── screenshots/                     # Copies of existing EHSCN app PNGs
│   └── PLATFORM_PATTERNS.md            # Analysis of existing app UX
├── README.md                            # Knowledge base index/guide
scripts/
├── crawl-yellowbird.mjs                 # Node script: map + crawl + write files
└── process-crawl-results.mjs            # Node script: transform raw crawl data into pages/
```

---

## Task 1: Set Up Folder Structure & Install Firecrawl SDK

**Files:**
- Create: `knowledge-base/yellowbird/pages/.gitkeep`
- Create: `knowledge-base/yellowbird/screenshots/full-page/.gitkeep`
- Create: `knowledge-base/yellowbird/screenshots/sections/.gitkeep`
- Create: `knowledge-base/ehscn-existing/screenshots/.gitkeep`

- [ ] **Step 1: Create the knowledge-base directory tree**

```bash
mkdir -p knowledge-base/yellowbird/pages
mkdir -p knowledge-base/yellowbird/screenshots/full-page
mkdir -p knowledge-base/yellowbird/screenshots/sections
mkdir -p knowledge-base/ehscn-existing/screenshots
mkdir -p scripts

touch knowledge-base/yellowbird/pages/.gitkeep
touch knowledge-base/yellowbird/screenshots/full-page/.gitkeep
touch knowledge-base/yellowbird/screenshots/sections/.gitkeep
touch knowledge-base/ehscn-existing/screenshots/.gitkeep
```

- [ ] **Step 2: Install Firecrawl SDK**

```bash
npm init -y
npm install @mendable/firecrawl-js dotenv
```

Note: The npm package is `@mendable/firecrawl-js` (not `firecrawl-js`). We need `dotenv` to load `FIRECRAWL_API_KEY` from `.env.local`. This `package.json` lives at the repo root as a scripts workspace — the Next.js app will be scaffolded separately later.

**Prerequisite:** Requires Node.js >= 18. Verify with `node --version`.

- [ ] **Step 3: Copy existing EHSCN screenshots into knowledge base**

Copy the existing app screenshots from the repo root into the knowledge base for co-location:

```bash
cp admin-dashboard.png admin-job-edit.png admin-jobs.png \
   bid-dialog-step1.png client-dashboard.png client-messages.png \
   consultant-home.png consultant-register-step1of9.png \
   consultant-sees-job.png create-job-step1.png create-job-step2.png \
   create-job-step3.png gap-signin-page.png job-created-pending.png \
   knowledge-base/ehscn-existing/screenshots/
```

- [ ] **Step 4: Commit**

```bash
git add knowledge-base/ scripts/ package.json package-lock.json
git commit -m "chore: scaffold knowledge-base directory and install firecrawl SDK"
```

---

## Task 2: Map YellowBird Site — Discover All URLs

**Files:**
- Create: `scripts/crawl-yellowbird.mjs`
- Output: `knowledge-base/yellowbird/_sitemap.json`

- [ ] **Step 1: Write the mapping script**

Create `scripts/crawl-yellowbird.mjs`:

```javascript
import FirecrawlApp from '@mendable/firecrawl-js';
import { config } from 'dotenv';
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { resolve, dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

config({ path: resolve(__dirname, '../.env.local') });

if (!process.env.FIRECRAWL_API_KEY) {
  console.error('ERROR: FIRECRAWL_API_KEY not found in .env.local');
  process.exit(1);
}

const firecrawl = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY });

async function mapSite() {
  console.log('Mapping goyellowbird.com...');
  const result = await firecrawl.map('https://goyellowbird.com', {
    limit: 500,
    sitemap: 'include',
  });

  // Log response shape for debugging
  console.log('Response keys:', Object.keys(result));

  const urls = result.links || result.urls || [];
  const outputPath = resolve(__dirname, '../knowledge-base/yellowbird/_sitemap.json');
  writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`Found ${urls.length} URLs`);
  console.log(`Saved to ${outputPath}`);
}

mapSite().catch(console.error);
```

- [ ] **Step 2: Run the mapping script**

```bash
node scripts/crawl-yellowbird.mjs
```

Expected: Console outputs the number of discovered URLs. `_sitemap.json` is written with all links.

- [ ] **Step 3: Review and prune the URL list**

Open `knowledge-base/yellowbird/_sitemap.json` and remove:
- URLs containing `?` (query-param variants)
- URLs ending in `.pdf`, `.jpg`, `.png`, `.svg`, `.css`, `.js` (asset files)
- URLs with identical paths differing only by trailing slash (keep the version without)
- URLs pointing to subdomains or external sites

Note the total count — this determines credit cost for the crawl (~1 credit per page).

**REVIEW GATE:** Pause here. Show the URL list to the user and confirm it looks complete and reasonable before spending crawl credits.

- [ ] **Step 4: Commit**

```bash
git add scripts/crawl-yellowbird.mjs knowledge-base/yellowbird/_sitemap.json
git commit -m "feat: map yellowbird site — discover all public URLs"
```

---

## Task 3: Crawl All Pages — Extract Content & Full-Page Screenshots

**Files:**
- Modify: `scripts/crawl-yellowbird.mjs` (add crawl function)
- Create: `scripts/process-crawl-results.mjs`
- Output: `knowledge-base/yellowbird/pages/*.md`
- Output: `knowledge-base/yellowbird/screenshots/full-page/*.png`
- Output: `knowledge-base/yellowbird/_crawl-metadata.json`

- [ ] **Step 1: Add the crawl function to the script**

Add to `scripts/crawl-yellowbird.mjs`:

```javascript
async function crawlSite() {
  console.log('Crawling goyellowbird.com...');
  const result = await firecrawl.crawl('https://goyellowbird.com', {
    limit: 200,
    scrapeOptions: {
      formats: ['markdown', 'screenshot'],
    },
  });

  // Log crawl job ID for recovery if needed
  console.log(`Crawl ID: ${result.id ?? 'not returned'}`);

  const outputPath = resolve(__dirname, '../knowledge-base/yellowbird/_crawl-raw.json');
  writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`Crawled ${result.data?.length ?? 0} pages`);
  console.log(`Credits used: ${result.creditsUsed ?? 'unknown'}`);
  console.log(`Saved raw results to ${outputPath}`);
}

// If crawl fails partway, check status with:
// const status = await firecrawl.checkCrawlStatus(crawlId);


// Switch between map and crawl via CLI arg
const command = process.argv[2] || 'map';
if (command === 'map') {
  mapSite().catch(console.error);
} else if (command === 'crawl') {
  crawlSite().catch(console.error);
} else {
  console.log('Usage: node scripts/crawl-yellowbird.mjs [map|crawl]');
}
```

- [ ] **Step 2: Run the crawl**

```bash
node scripts/crawl-yellowbird.mjs crawl
```

Expected: Console shows progress. Raw results saved to `_crawl-raw.json`. This may take several minutes depending on page count.

- [ ] **Step 3: Write the processing script**

Create `scripts/process-crawl-results.mjs` — transforms raw crawl JSON into individual page files + screenshots:

```javascript
import { readFileSync, writeFileSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(__dirname, '../knowledge-base/yellowbird');
const raw = JSON.parse(readFileSync(join(BASE, '_crawl-raw.json'), 'utf-8'));

function urlToFilename(url) {
  const u = new URL(url);
  let path = u.pathname.replace(/^\/|\/$/g, '') || 'home';
  return path.replace(/\//g, '--');
}

// Write metadata
writeFileSync(
  join(BASE, '_crawl-metadata.json'),
  JSON.stringify({
    crawledAt: new Date().toISOString(),
    totalPages: raw.data?.length ?? 0,
    creditsUsed: raw.creditsUsed ?? null,
    status: raw.status,
  }, null, 2)
);

async function processPages() {
for (const page of raw.data || []) {
  const url = page.metadata?.sourceURL || page.metadata?.url;
  if (!url) continue;

  const filename = urlToFilename(url);

  // Write markdown with frontmatter
  const frontmatter = [
    '---',
    `url: ${url}`,
    `title: "${(page.metadata?.title || '').replace(/"/g, '\\"')}"`,
    `description: "${(page.metadata?.description || '').replace(/"/g, '\\"')}"`,
    `crawled: ${new Date().toISOString().split('T')[0]}`,
    '---',
    '',
    page.markdown || '[No content extracted]',
  ].join('\n');

  writeFileSync(join(BASE, 'pages', `${filename}.md`), frontmatter);
  console.log(`Wrote pages/${filename}.md`);

  // Write screenshot if present (may be base64 data URI or a URL)
  if (page.screenshot) {
    const outPath = join(BASE, 'screenshots/full-page', `${filename}.png`);
    if (page.screenshot.startsWith('http')) {
      // Screenshot is a URL — download it
      const res = await fetch(page.screenshot);
      const buffer = Buffer.from(await res.arrayBuffer());
      writeFileSync(outPath, buffer);
    } else {
      // Screenshot is base64
      const screenshotData = page.screenshot.replace(/^data:image\/\w+;base64,/, '');
      writeFileSync(outPath, Buffer.from(screenshotData, 'base64'));
    }
    console.log(`Wrote screenshots/full-page/${filename}.png`);
  }
}

}
console.log(`\nDone. Processed ${raw.data?.length ?? 0} pages.`);
}

processPages().catch(console.error);
```

- [ ] **Step 4: Run the processing script**

```bash
node scripts/process-crawl-results.mjs
```

Expected: Individual `.md` files appear in `knowledge-base/yellowbird/pages/` and `.png` files in `knowledge-base/yellowbird/screenshots/full-page/`.

- [ ] **Step 5: Verify output**

```bash
ls knowledge-base/yellowbird/pages/ | head -20
ls knowledge-base/yellowbird/screenshots/full-page/ | head -20
head -10 knowledge-base/yellowbird/pages/home.md
```

Confirm: markdown files have frontmatter, screenshots exist, content looks reasonable.

- [ ] **Step 6: Clean up raw crawl data**

The `_crawl-raw.json` file will be very large (contains base64 screenshots). Add it to `.gitignore`:

```bash
echo "knowledge-base/yellowbird/_crawl-raw.json" >> .gitignore
```

- [ ] **Step 7: Commit**

```bash
git add knowledge-base/yellowbird/ scripts/ .gitignore
git commit -m "feat: crawl yellowbird — extract content and full-page screenshots"
git push
```

---

## Task 4: Section-Level Visual Capture with Playwright

**Files:**
- Output: `knowledge-base/yellowbird/screenshots/sections/*.png`

This task uses Playwright MCP tools (already available in the dev environment) to visit key pages and capture individual sections.

- [ ] **Step 1: Identify key pages for section breakdown**

Review the sitemap and page list from Task 3. Select up to 15 pages that represent distinct layout templates. At minimum:
- Home page
- About / company page
- Services overview
- Individual service pages (2-3 representative ones)
- Pricing / how it works
- Contact
- Blog listing
- A blog post (representative)
- Any other unique layouts

- [ ] **Step 2: Capture home page sections**

Using Playwright MCP tools, execute the following sequence:

1. `browser_navigate` to `https://goyellowbird.com`
2. `browser_snapshot` to see the page structure and identify element refs
3. For each section, use `browser_take_screenshot` with element targeting:
   - **Nav:** target `nav` or `header` element → save as `home--nav.png`
   - **Hero:** target the first large section/banner (look for `[class*="hero"]`, `[class*="banner"]`, or the first `section` after `header`) → save as `home--hero.png`
   - **CTA sections:** target elements with CTA buttons (look for `[class*="cta"]`, `a[class*="btn"]`, `button`) → save as `home--cta-1.png`, `home--cta-2.png`
   - **Content/services area:** target mid-page `section` elements → save as `home--services.png`
   - **Social proof:** target `[class*="testimonial"]`, `[class*="review"]`, `[class*="client"]` → save as `home--testimonials.png`
   - **Footer:** target `footer` element → save as `home--footer.png`
4. Move each screenshot to `knowledge-base/yellowbird/screenshots/sections/`

If element-level targeting isn't available, use `browser_take_screenshot` of the full viewport after scrolling to each section with `browser_press_key` (Page Down) or `browser_evaluate` (`window.scrollTo(0, Y)`).

- [ ] **Step 3: Repeat for remaining key pages**

For each key page identified in Step 1, repeat the same sequence:

1. `browser_navigate` to the page URL
2. `browser_snapshot` to identify the page structure
3. `browser_take_screenshot` for each distinct section using the same selector strategy:
   - Common selectors to try: `nav`, `header`, `footer`, `section`, `[class*="hero"]`, `[class*="cta"]`, `[class*="form"]`, `[class*="pricing"]`, `[class*="testimonial"]`, `[class*="blog"]`, `[class*="card"]`
   - If selectors don't match, use the snapshot output to find the correct element refs
4. Save with `<route>--<section>.png` naming

Focus on capturing:
- Button styles, placement, and text
- Form layouts and field arrangements
- Card/grid layouts for listings
- Navigation patterns (breadcrumbs, sidebars, sub-navs)
- How CTAs are positioned relative to content

**Cap:** Stop after 15 pages. Prioritize pages with unique layouts over pages that reuse the same template.

- [ ] **Step 4: Commit**

```bash
git add knowledge-base/yellowbird/screenshots/sections/
git commit -m "feat: add section-level screenshots of key yellowbird pages"
git push
```

---

## Task 5: Curated Site Analysis

**Files:**
- Create: `knowledge-base/yellowbird/SITE_ANALYSIS.md`
- Create: `knowledge-base/ehscn-existing/PLATFORM_PATTERNS.md`
- Create: `knowledge-base/README.md`

- [ ] **Step 1: Generate SITE_ANALYSIS.md**

Read all files in `knowledge-base/yellowbird/pages/` and review all screenshots. Produce a structured analysis document organized by these sections:

```markdown
# YellowBird Site Analysis

**Crawled:** 2026-03-25
**Total pages:** [N]
**Source:** https://goyellowbird.com

---

## Navigation & Information Architecture
- Site menu structure and hierarchy
- How pages link to each other
- Breadcrumb patterns
- Mobile navigation approach

## Messaging & Copy
- Primary tagline / value proposition
- How they describe their services
- Tone of voice (professional, casual, technical)
- Key phrases and terminology used

## CTAs & Conversion Points
- Button text patterns (what do they say?)
- Where CTAs appear on each page
- How many CTAs per page
- Form fields and what they ask for

## Social Proof & Trust
- Testimonials (who, format, placement)
- Client logos
- Case studies or success stories
- Statistics / metrics they highlight
- Certifications or badges

## Content Strategy
- Blog post topics and categories
- Resource types (whitepapers, guides, webinars)
- FAQ topics
- Newsletter / email capture approach

## Visual Patterns
- Layout templates used across pages
- Color palette
- Typography choices
- Image styles (stock photos, illustrations, icons)
- Spacing and whitespace patterns
- Card/grid patterns for listings
```

- [ ] **Step 2: Generate PLATFORM_PATTERNS.md**

Read the existing EHSCN app screenshots in `knowledge-base/ehscn-existing/screenshots/` and produce a summary:

```markdown
# EHSCN Existing Platform — UX Patterns

**Source:** Existing Angular app screenshots

---

## Client Experience
- Dashboard layout
- Job creation flow (3-step form)
- Messaging interface
- What works, what doesn't

## Consultant Experience
- Home/job browse
- Bid submission
- Registration flow (9-step)
- Profile management

## Admin Experience
- Job management dashboard
- Job editing interface

## Patterns to Keep
- [things that work well]

## Patterns to Improve
- [things identified in stakeholder interview as problematic]
```

- [ ] **Step 3: Write knowledge-base README**

Create `knowledge-base/README.md`:

```markdown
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
```

- [ ] **Step 4: Commit**

```bash
git add knowledge-base/
git commit -m "feat: add curated site analysis, platform patterns, and KB readme"
git push
```

---

## Task 6: Final Review & Push

- [ ] **Step 1: Verify knowledge base completeness**

```bash
# Count pages
ls knowledge-base/yellowbird/pages/*.md | wc -l

# Count full-page screenshots
ls knowledge-base/yellowbird/screenshots/full-page/*.png | wc -l

# Count section screenshots
ls knowledge-base/yellowbird/screenshots/sections/*.png | wc -l

# Check analysis docs exist
ls -la knowledge-base/yellowbird/SITE_ANALYSIS.md
ls -la knowledge-base/ehscn-existing/PLATFORM_PATTERNS.md
ls -la knowledge-base/README.md
```

Expected: Pages and full-page screenshots should have roughly equal counts. Section screenshots should exist for key pages. All three analysis docs present.

- [ ] **Step 2: Check repo size**

```bash
du -sh knowledge-base/
```

If over 50MB, consider Git LFS for the screenshots directory.

- [ ] **Step 3: Final push**

```bash
git push
```

- [ ] **Step 4: Verify on GitHub**

Check https://github.com/place-to-stand/ehscn-platform to confirm all files are visible.
