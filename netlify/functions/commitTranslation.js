const jwt = require('jsonwebtoken');
const fetch = require('node-fetch'); // Ensure node-fetch is available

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

// Helper function to set a nested property value in an object using a string path
function setNestedProperty(obj, path, value) {
    const parts = path.split('.');
    let current = obj;
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (i === parts.length - 1) {
            // Last part: set the value
            // Handle array indices for the last part
            if (!isNaN(parseInt(part)) && Array.isArray(current)) {
                 current[parseInt(part)] = value;
            } else {
                 current[part] = value;
            }
        } else {
            // Intermediate part: ensure path exists
            // Handle array indices for intermediate parts
            if (!isNaN(parseInt(parts[i + 1])) && !Array.isArray(current[part])) {
                current[part] = [];
            } else if (typeof current[part] !== 'object' || current[part] === null) {
                current[part] = {};
            }
            current = current[part];
        }
    }
}


exports.handler = async (event) => {
    // 1. Check for required environment variables
    const { MAURNET_TOKEN, GITHUB_REPO_OWNER, GITHUB_REPO_NAME, FIXED_JWT_SECRET_MAURINEX_PROD } = process.env;
    if (!MAURNET_TOKEN || !GITHUB_REPO_OWNER || !GITHUB_REPO_NAME) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: Missing GitHub environment variables.' }),
        };
    }
    if (!FIXED_JWT_SECRET_MAURINEX_PROD) { // Guard for FIXED_JWT_SECRET_MAURINEX_PROD
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: FIXED_JWT_SECRET_MAURINEX_PROD environment variable is not set.' }),
        };
    }

    // 2. Ensure it's a POST request
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: 'Method Not Allowed' }),
        };
    }

    // 3. Authenticate with JWT
    const authHeader = event.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return {
            statusCode: 401,
            body: JSON.stringify({ message: 'Unauthorized: No token provided or invalid format.' }),
        };
    }
    const token = authHeader.split(' ')[1];

    try {
        jwt.verify(token, FIXED_JWT_SECRET_MAURINEX_PROD); // Use FIXED_JWT_SECRET_MAURINEX_PROD
        // Token is valid, proceed with the operation
    } catch (error) {
        return {
            statusCode: 401,
            body: JSON.stringify({ message: `Unauthorized: Invalid token. ${error.message}` }),
        };
    }

    // 4. Parse the incoming data - Expects granular update: { key: "generic.key.path", en: "value", fr: "value", es: "value" }
    let incomingKey;
    let approvedTranslations;
    try {
        const body = JSON.parse(event.body);
        incomingKey = body.key;
        approvedTranslations = body.approvedTranslations; // e.g., {en: "new text", fr: "nouveau texte"}

        if (!incomingKey || !approvedTranslations || Object.keys(approvedTranslations).length === 0) {
            return { statusCode: 400, body: JSON.stringify({ message: 'Bad Request: Missing key or approvedTranslations.' }) };
        }
    } catch (e) {
        return { statusCode: 400, body: JSON.stringify({ message: `Bad Request: Invalid JSON body. ${e.message}` }) };
    }

    // --- GitHub API Interaction ---
    const filePath = 'translations/all.js';
    const githubApiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;
    const commitMessage = `feat: Update translation for key "${incomingKey}" via admin panel`;

    try {
        // A. Get the current file content and SHA
        let currentSha;
        let existingTranslationsData;

        const githubGetResponse = await fetch(githubApiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `token ${MAURNET_TOKEN}`,
                'Accept': 'application/vnd.github.v3.raw', // Request raw content
            },
        });

        if (!githubGetResponse.ok) {
            const errorBody = await githubGetResponse.text();
            throw new Error(`GitHub API error fetching current file: ${githubGetResponse.status} - ${errorBody}`);
        }

        const rawFileContent = await githubGetResponse.text();

        // Parse the existing JS file content to extract the MaurinexTranslations object
        // WARNING: Using eval is dangerous with untrusted input. Here, `all.js` is controlled, so it's acceptable.
        let tempWindow = {}; // Create a temporary window object
        eval(rawFileContent.replace(/window\.MaurinexTranslations\s*=\s*/, 'tempWindow.MaurinexTranslations = '));
        existingTranslationsData = tempWindow.MaurinexTranslations;

        if (!existingTranslationsData) {
            throw new Error('Could not parse existing MaurinexTranslations object from all.js');
        }

        currentSha = githubGetResponse.headers.get('etag').replace(/"/g, ''); // SHA is often in Etag header for raw content

        // B. Apply granular updates
        for (const lang of Object.keys(approvedTranslations)) {
            const langSpecificKey = incomingKey.replace('.', `.${lang}.`); // Reconstruct lang-specific path
            const newValue = approvedTranslations[lang];
            setNestedProperty(existingTranslationsData, langSpecificKey, newValue);
        }

        // C. Prepare updated file content for GitHub
        const updatedFileContent = `/**
 * Maurinex Translation & Service Data
 * Synchronized: EN, ES, FR
 */

window.MaurinexTranslations = ${JSON.stringify(existingTranslationsData, null, 2)};
`;
        const contentEncoded = Buffer.from(updatedFileContent).toString('base64');
        
        // D. Commit the updated file
        const updateResponse = await fetch(githubApiUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${MAURNET_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json',
            },
            body: JSON.stringify({
                message: commitMessage,
                content: contentEncoded,
                sha: currentSha, // Provide the SHA for update
                branch: 'main', // Assuming 'main' branch
            }),
        });

        if (!updateResponse.ok) {
            const errorBody = await updateResponse.json();
            console.error('GitHub API update error:', errorBody);
            throw new Error(`Failed to commit file to GitHub: ${errorBody.message}`);
        }

        // 6. Return success response
        return {
            statusCode: 200,
            body: JSON.stringify({ success: true, message: 'Content saved. Netlify is rebuilding the site.' }),
        };

    } catch (error) {
        console.error('An error occurred in the Netlify function:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: `An internal error occurred: ${error.message}` }),
        };
    }
};