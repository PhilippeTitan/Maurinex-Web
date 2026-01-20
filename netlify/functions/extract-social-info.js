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
    if (titleMatch) {
        const extractedTitle = titleMatch[1].split(' - YouTube')[0].split(' | Facebook')[0].trim();
        // Detect if we hit a wall (Facebook login/error pages)
        if (["Error", "Facebook", "Log in", "Log into Facebook"].includes(extractedTitle)) {
            return { 
                statusCode: 403, 
                headers, 
                body: JSON.stringify({ success: false, message: 'Facebook blocked the extraction. Please try a public Page URL or check if the profile is in Professional Mode.' }) 
            };
        }
        channelInfo.title = extractedTitle;
    }

    // 2. Try to get Image
    const imageMatch = html.match(/<meta property="og:image" content="([^"]+)">/);
    if (imageMatch) channelInfo.thumbnail = imageMatch[1];

    // 3. Try to get Sub Count (Platform specific heuristics)
    if (platform === 'youtube') {
        const subMatch = html.match(/([0-9.,KMB]+)\s+subscribers/i);
        if (subMatch) channelInfo.subCount = parseAbbreviatedNumber(subMatch[1]);
    } else if (platform === 'twitch') {
        const followMatch = html.match(/([0-9.,KMB]+)\s+followers/i);
        if (followMatch) channelInfo.subCount = parseAbbreviatedNumber(followMatch[1]);
    } else if (platform === 'facebook') {
        // More aggressive search for Facebook metrics in the whole HTML
        const followRegex = /"edge_followed_by":\{"count":(\d+)\}/; // Common for business profiles
        const metaRegex = /([0-9.,KMB]+)\s+(followers|suivis|abonnés)/i;
        
        const jsonMatch = html.match(followRegex);
        const textMatch = html.match(metaRegex);

        if (jsonMatch) {
            channelInfo.subCount = parseInt(jsonMatch[1]);
        } else if (textMatch) {
            channelInfo.subCount = parseAbbreviatedNumber(textMatch[1]);
        }
    }

    // Final Validation: If we still have 0 followers on a platform that should have them
    if (channelInfo.subCount === 0 && platform !== 'facebook') {
        // We let Facebook through with 0 sometimes because it's the hardest to scrape,
        // but for others, 0 usually means extraction failed.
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
