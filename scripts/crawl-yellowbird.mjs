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

  console.log('Response keys:', Object.keys(result));

  const urls = result.links || result.urls || [];
  const outputPath = resolve(__dirname, '../knowledge-base/yellowbird/_sitemap.json');
  writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`Found ${urls.length} URLs`);
  console.log(`Saved to ${outputPath}`);
}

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
