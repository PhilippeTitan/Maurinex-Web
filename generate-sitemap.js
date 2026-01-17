const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://maurinex.netlify.app';
const OUTPUT_FILE = 'sitemap.xml';

// Files to exclude from the public sitemap
const IGNORED_FILES = [
    'admin.html',
    'admin-proposals.html',
    'google9c50fc491fabb589.html',
    '404.html'
];

// Priority map (optional, defaults to 0.8)
const PRIORITIES = {
    'index.html': '1.0',
  'services.html': '0.8',
  'Social Assistance/social-assistance.html': '0.8',
  'Social Assistance/Hoster/hoster.html': '0.7',
  'Social Assistance/Streamer/streamer.html': '0.7',
  'contact.html': '0.8',
};

function generateSitemap() {
    console.log('🔍 Scanning for HTML files...');
    
    const files = fs.readdirSync(__dirname);
    const htmlFiles = files.filter(file => 
        file.endsWith('.html') && 
        !IGNORED_FILES.includes(file)
    );

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    htmlFiles.forEach(file => {
        const priority = PRIORITIES[file] || '0.6';
        
        // Handle "index.html" as the root URL
        const urlPath = file === 'index.html' ? '' : `/${file.replace('.html', '')}`;
        const fullUrl = `${BASE_URL}${urlPath}`;

        xml += `
  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
        
        console.log(`✅ Added: ${file} -> ${fullUrl}`);
    });

    xml += `
</urlset>`;

    fs.writeFileSync(path.join(__dirname, OUTPUT_FILE), xml, 'utf8');
    console.log(`\n🎉 Sitemap generated successfully at: ${OUTPUT_FILE}`);
}

generateSitemap();
