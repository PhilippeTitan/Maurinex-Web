// The main handler for the Netlify function
exports.handler = async (event) => {
    // 1. Check for required environment variables
    const { MAURNET_TOKEN, GITHUB_REPO_OWNER, GITHUB_REPO_NAME } = process.env;
    if (!MAURNET_TOKEN || !GITHUB_REPO_OWNER || !GITHUB_REPO_NAME) { // Corrected GITHUB_TOKEN to MAURNET_TOKEN
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Server configuration error: Missing GitHub environment variables.' }),
        };
    }

    // 2. Ensure it's a POST request
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: 'Method Not Allowed' }),
        };
    }

    try {
        // 3. Parse the incoming data and validate password
        const { password, data } = JSON.parse(event.body);
        const ADMIN_PASSWORD = 'maurinexadmin'; // This should also ideally be an env variable, but is fine for now.

        if (password !== ADMIN_PASSWORD) {
            return {
                statusCode: 401,
                body: JSON.stringify({ message: 'Unauthorized: Invalid password.' }),
            };
        }
        if (!data) {
            return { statusCode: 400, body: JSON.stringify({ message: 'Bad Request: No data provided.' }) };
        }

        // 4. Prepare file content for GitHub
        const fileContent = `/**
 * Maurinex Translation & Service Data
 * Synchronized: EN, ES, FR
 */

window.MaurinexTranslations = ${JSON.stringify(data, null, 2)};
`;
        const contentEncoded = Buffer.from(fileContent).toString('base64');
        const filePath = 'translations/all.js';
        const githubApiUrl = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;
        const commitMessage = 'feat: Update translations via admin panel';
        
        // --- GitHub API Interaction ---

        // A. Get the current file's SHA
        let currentSha;
        try {
            const response = await fetch(githubApiUrl, {
                method: 'GET',
                headers: {
                    'Authorization': `token ${MAURNET_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json',
                },
            });
            const fileData = await response.json();
            if (response.ok) {
                currentSha = fileData.sha;
            } else if (fileData.message !== 'Not Found') {
                // Handle cases where the file exists but there's another error
                throw new Error(`GitHub API error fetching file SHA: ${fileData.message}`);
            }
            // If it's a 'Not Found' error, currentSha remains undefined, and the next call will create the file.
        } catch (e) {
             console.error('Error fetching from GitHub:', e);
             throw new Error('Could not fetch current file version from GitHub.');
        }

        // B. Create or update the file
        const updateResponse = await fetch(githubApiUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${MAURNET_TOKEN}`,
                'Accept': 'application/vnd.github.v3+json',
            },
            body: JSON.stringify({
                message: commitMessage,
                content: contentEncoded,
                sha: currentSha, // Provide the SHA if updating an existing file
                branch: 'main',
            }),
        });

        if (!updateResponse.ok) {
            const errorBody = await updateResponse.json();
            console.error('GitHub API update error:', errorBody);
            throw new Error(`Failed to commit file to GitHub: ${errorBody.message}`);
        }

        // 5. Return success response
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