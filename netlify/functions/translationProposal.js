// File: netlify/functions/translationProposal.js
const fetch = require('node-fetch'); // Node-fetch in Netlify Functions
const LIBRE_TRANSLATE_API = "https://libretranslate.de/translate";

exports.handler = async (event) => {
  try {
    const { key, newText, targetLanguages } = JSON.parse(event.body);
    const proposals = {};

    for (const lang of targetLanguages) {
      const response = await fetch(LIBRE_TRANSLATE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          q: newText,
          source: 'en',
          target: lang,
          format: 'text'
        })
      });

      const data = await response.json();
      proposals[lang] = data.translatedText;
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ key, original: newText, proposals }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
