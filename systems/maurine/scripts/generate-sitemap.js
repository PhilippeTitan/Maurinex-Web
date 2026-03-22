import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = 'https://maurinex.netlify.app';
const OUTPUT_FILE = 'dist/sitemap.xml';

const PRIORITIES = {
  '': '1.0',
  'services/': '0.8',
  'checkout/': '0.7',
  'contact/': '0.8'
};

const today = new Date().toISOString().split('T')[0];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

for (const pagePath of Object.keys(PRIORITIES)) {
  const priority = PRIORITIES[pagePath];
  const fullUrl = `${BASE_URL}/${pagePath}`;
  xml += `\n  <url>\n    <loc>${fullUrl}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

xml += '\n</urlset>\n';

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(path.join(process.cwd(), OUTPUT_FILE), xml, 'utf8');