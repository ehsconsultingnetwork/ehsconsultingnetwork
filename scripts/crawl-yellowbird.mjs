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
