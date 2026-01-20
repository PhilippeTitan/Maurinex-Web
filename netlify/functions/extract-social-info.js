const fetch = require('node-fetch');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  
  try {
    const { url, platform } = JSON.parse(event.body);
    if (!url) return { statusCode: 400, headers, body: JSON.stringify({ message: 'URL missing' }) };

    // Fetch the page content to "extract" info from meta tags
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
    });
    const html = await response.text();

    let channelInfo = {
        url: url,
        title: 'Unknown Channel',
        thumbnail: 'https://api.dicebear.com/7.x/identicon/svg?seed=' + platform,
        subCount: 0,
        id: platform + '_' + Date.now()
    };

    // --- EXTRACTION LOGIC (Basic Scraper) ---
    
    // 1. Try to get Title from meta tags
    const titleMatch = html.match(/<meta property="og:title" content="([^"]+)">/) || html.match(/<title>([^<]+)<\/title>/);
    if (titleMatch) channelInfo.title = titleMatch[1].split(' - YouTube')[0].split(' | Facebook')[0].trim();

    // 2. Try to get Image
    const imageMatch = html.match(/<meta property="og:image" content="([^"]+)">/);
    if (imageMatch) channelInfo.thumbnail = imageMatch[1];

    // 3. Try to get Sub Count (Platform specific heuristics)
    if (platform === 'youtube') {
        // YouTube often has "X subscribers" in the description or meta
        const subMatch = html.match(/([0-9.,KMB]+)\s+subscribers/i);
        if (subMatch) channelInfo.subCount = parseAbbreviatedNumber(subMatch[1]);
    } else if (platform === 'twitch') {
        const followMatch = html.match(/([0-9.,KMB]+)\s+followers/i);
        if (followMatch) channelInfo.subCount = parseAbbreviatedNumber(followMatch[1]);
    } else if (platform === 'facebook') {
        // Facebook meta description: "X likes · Y followers"
        const followMatch = html.match(/([0-9.,KMB]+)\s+followers/i) || html.match(/([0-9.,KMB]+)\s+suivis/i);
        const likeMatch = html.match(/([0-9.,KMB]+)\s+likes/i) || html.match(/([0-9.,KMB]+)\s+J'aime/i);
        
        if (followMatch) {
            channelInfo.subCount = parseAbbreviatedNumber(followMatch[1]);
        } else if (likeMatch) {
            channelInfo.subCount = parseAbbreviatedNumber(likeMatch[1]);
        }
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, channel: channelInfo })
    };

  } catch (error) {
    console.error('Extraction Error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: 'Technical extraction failed', details: error.message })
    };
  }
};

function parseAbbreviatedNumber(str) {
    let num = parseFloat(str.replace(/,/g, ''));
    if (str.toUpperCase().includes('K')) num *= 1000;
    if (str.toUpperCase().includes('M')) num *= 1000000;
    if (str.toUpperCase().includes('B')) num *= 1000000000;
    return Math.floor(num);
}
