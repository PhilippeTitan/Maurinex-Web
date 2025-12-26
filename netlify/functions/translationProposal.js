// This Netlify function is part of the Translation Proposal Engine.
// Its primary role is to generate translation proposals for a given English text
// using a local LibreTranslate instance. It does not handle state updates or commits
// to the GitHub repository directly; these are managed by other parts of the system.
//
// Expects:
// - POST request with JSON body: { key: string, newText: string, targetLanguages: string[] }
// - Local LibreTranslate instance running at http://localhost:5000/translate
//
// Returns:
// - JSON body: { key: string, original: string, old: object, proposals: object, warnings: string[] }
//
const LIBRE_TRANSLATE_API = "http://localhost:5000/translate";

// Helper function to get a nested property value from an object using a string path
function getNestedProperty(obj, path) {
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
        if (current === undefined || current === null) return undefined;
        // Handle array indices
        if (!isNaN(parseInt(part)) && Array.isArray(current)) {
            current = current[parseInt(part)];
        } else {
            current = current[part];
        }
    }
    return current;
}

// Lightweight English text validation helper
function validateEnglishText(text) {
    const warnings = [];
    const trimmedText = text.trim();

    // Rule 1: Ends with standard punctuation (period, question mark, exclamation mark)
    if (trimmedText.length > 0 && !/[.?!]$/.test(trimmedText)) {
        warnings.push("Source English may be incomplete: Does not end with standard punctuation (.?!).");
    }

    // Rule 2: Unbalanced punctuation (simple check for pairs)
    // Counting open/close for parens, brackets, braces
    const parensOpen = (trimmedText.match(/\(/g) || []).length;
    const parensClose = (trimmedText.match(/\)/g) || []).length;
    if (parensOpen !== parensClose) warnings.push("Source English may have unbalanced parentheses.");

    const bracketsOpen = (trimmedText.match(/\[/g) || []).length;
    const bracketsClose = (trimmedText.match(/\]/g) || []).length;
    if (bracketsOpen !== bracketsClose) warnings.push("Source English may have unbalanced brackets.");
    
    const bracesOpen = (trimmedText.match(/\{/g) || []).length;
    const bracesClose = (trimmedText.match(/\}/g) || []).length;
    if (bracesOpen !== bracesClose) warnings.push("Source English may have unbalanced braces.");

    // Simple check for odd number of double quotes
    const doubleQuotes = (trimmedText.match(/"/g) || []).length;
    if (doubleQuotes % 2 !== 0) warnings.push("Source English may have unbalanced double quotes.");
    
    // Rule 3: Dangling hyphen/dash (text ends with - or —)
    if (trimmedText.length > 0 && (trimmedText.endsWith('-') || trimmedText.endsWith('—'))) {
        warnings.push("Source English may end with a dangling hyphen or dash.");
    }

    return warnings;
}

exports.handler = async (event) => {
  try {
    const { key, newText, targetLanguages } = JSON.parse(event.body);
    const proposals = {};
    const oldTranslations = {};
    const GITHUB_REPO_OWNER = process.env.GITHUB_REPO_OWNER;
    const GITHUB_REPO_NAME = process.env.GITHUB_REPO_NAME;
    const MAURNET_TOKEN = process.env.MAURNET_TOKEN;
    const validationWarnings = validateEnglishText(newText); // Perform validation

    if (!GITHUB_REPO_OWNER || !GITHUB_REPO_NAME || !MAURNET_TOKEN) {
      return {
          statusCode: 500,
          body: JSON.stringify({ message: 'Server configuration error: Missing GitHub environment variables.' }),
      };
    }

    const filePath = 'translations/all.js';
    const githubApiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;

    // Fetch current content of all.js from GitHub
    let existingTranslationsData = {};
    try {
        const githubGetResponse = await fetch(githubApiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `token ${MAURNET_TOKEN}`,
                'Accept': 'application/vnd.github.com.raw', // Request raw content
            },
        });

        if (!githubGetResponse.ok) {
            const errorBody = await githubGetResponse.text();
            throw new Error(`GitHub API error fetching current file: ${githubGetResponse.status} - ${githubGetResponse.statusText} - ${errorBody}`);
        }

        const rawFileContent = await githubGetResponse.text();
        
        // Parse the existing JS file content to extract the MaurinexTranslations object
        let tempWindow = {};
        // Use a function to safely parse the JS content
        const parseJsContent = (content) => {
            const wrapper = `(function() { ${content} })();`;
            // Execute in a limited scope
            try {
                // eslint-disable-next-line no-eval
                eval(wrapper.replace(/window\.MaurinexTranslations\s*=\s*/, 'tempWindow.MaurinexTranslations = '));
            } catch (evalError) {
                throw new Error(`Error evaluating JS content: ${evalError.message}`);
            }
            return tempWindow.MaurinexTranslations;
        };

        existingTranslationsData = parseJsContent(rawFileContent);

        if (!existingTranslationsData) {
            throw new Error('Could not parse existing MaurinexTranslations object from all.js');
        }
    } catch (e) {
        console.error('Error fetching/parsing all.js:', e);
        return { statusCode: 500, body: JSON.stringify({ message: `Failed to retrieve current translations for comparison: ${e.message}` }) };
    }


    // Get old values for all languages
    const allLangs = ['en', ...targetLanguages]; // Include source language 'en'
    for (const lang of allLangs) {
        const langSpecificKey = key.replace('.', `.${lang}.`);
        oldTranslations[lang] = getNestedProperty(existingTranslationsData, langSpecificKey) || '';
    }

    // Get proposals for target languages
    for (const lang of targetLanguages) {
      console.log(`[translationProposal] Fetching translation for lang '${lang}' from ${LIBRE_TRANSLATE_API}`);
      try {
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

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(`LibreTranslate API responded with status ${response.status}: ${errorBody}`);
        }

        const data = await response.json();
        if (!data.translatedText) {
            throw new Error(`LibreTranslate response for lang '${lang}' was missing 'translatedText'. Response: ${JSON.stringify(data)}`);
        }
        proposals[lang] = data.translatedText;

      } catch (e) {
        console.error(`[translationProposal] FATAL: Could not connect to LibreTranslate for lang '${lang}'. Error:`, e);
        // Re-throw the error to be caught by the main handler, which will return a 500 response
        throw new Error(`Failed to get translation for ${lang.toUpperCase()}. Is the local LibreTranslate service running at ${LIBRE_TRANSLATE_API}? Details: ${e.message}`);
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ key, original: newText, old: oldTranslations, proposals: proposals, warnings: validationWarnings }),
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};