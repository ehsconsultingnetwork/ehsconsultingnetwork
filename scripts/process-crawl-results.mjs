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
  console.log(`\nDone. Processed ${raw.data?.length ?? 0} pages.`);
}

processPages().catch(console.error);
