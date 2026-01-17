const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://maurinex.netlify.app';
const OUTPUT_FILE = 'sitemap.xml';

// Priority map for clean URLs
const PRIORITIES = {
  '': '1.0',
  'services/': '0.8',
  'social-assistance/': '0.8',
  'social-assistance/Hoster/': '0.7',
  'social-assistance/Streamer/': '0.7',
  'contact/': '0.8',
};

function generateSitemap() {
    console.log('🔍 Generating sitemap for Clean URL structure...');
    
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    Object.keys(PRIORITIES).forEach(pagePath => {
        const priority = PRIORITIES[pagePath];
        const fullUrl = `${BASE_URL}/${pagePath}`;

        xml += `
  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
        
        console.log(`✅ Added: ${fullUrl} (priority: ${priority})`);
    });

    xml += `
</urlset>`;

    fs.writeFileSync(path.join(__dirname, OUTPUT_FILE), xml, 'utf8');
    console.log(`\n🎉 Sitemap generated successfully at: ${OUTPUT_FILE}`);
}

generateSitemap();