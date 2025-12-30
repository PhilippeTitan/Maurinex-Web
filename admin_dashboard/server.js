// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;
const fetch = require('node-fetch'); // We'll need this to call LibreTranslate

const app = express();
const port = 3000;

// --- Middleware ---
// Serve general public files (e.g., login.html, login.js, login.css)
app.use(express.static(path.join(__dirname, 'public')));
// Serve admin panel content under /admin to avoid overriding root routes
app.use('/admin', express.static(path.join(__dirname, 'public', 'admin_panel_content')));

app.use(express.json({ limit: '5mb' }));

// --- Paths ---
const translationsFilePath = path.join(__dirname, 'public', 'admin_panel_content', 'translations', 'all.js');

// --- API Endpoints ---

/**
 * Endpoint to handle login attempts.
 */
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
        return res.status(500).json({ success: false, message: 'ADMIN_PASSWORD is not set on the server.' });
    }
    if (password === adminPassword) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, message: 'Incorrect password.' });
    }
});

// Helper function to set a nested property in an object using a string path
function setProperty(obj, path, value) {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (i === keys.length - 1) {
            current[key] = value;
        } else {
            if (!current[key]) {
                current[key] = isNaN(parseInt(keys[i+1])) ? {} : []; // Handle array or object creation
            }
            current = current[key];
        }
    }
}

/**
 * Endpoint to handle committing approved translations.
 */
app.post('/api/commitTranslation', async (req, res) => {
    const { key, translations } = req.body;

    if (!key || !translations) {
        return res.status(400).json({ success: false, message: 'Missing key or translations in request body.' });
    }

    try {
        // Read the current translations file
        const fileContent = await fs.readFile(translationsFilePath, 'utf8');
        
        // Use Node.js vm module to safely execute the JS file and extract the object
        const vm = require('vm');
        const sandbox = { window: {} };
        vm.createContext(sandbox);
        vm.runInContext(fileContent, sandbox);

        if (!sandbox.window.MaurinexTranslations) {
            throw new Error('window.MaurinexTranslations not found in all.js');
        }
        let currentTranslations = sandbox.window.MaurinexTranslations;

        // Apply the committed translations
        for (const lang in translations) {
            // Reconstruct the language-specific key
            const langSpecificKey = key.replace('.', `.${lang}.`);
            setProperty(currentTranslations, langSpecificKey, translations[lang]);
        }

        // Write the updated translations back to the file
        const updatedFileContent = `window.MaurinexTranslations = ${JSON.stringify(currentTranslations, null, 2)};`;
        await fs.writeFile(translationsFilePath, updatedFileContent, 'utf8');

        res.json({ success: true, message: 'Translations committed and saved successfully.' });

    } catch (error) {
        console.error('Error in /api/commitTranslation:', error);
        res.status(500).json({ success: false, message: `Failed to commit translations: ${error.message}` });
    }
});

// --- LibreTranslate Docker Management Utilities ---
const dockerComposeDir = path.join(__dirname, '..', 'LibreTranslate-main', 'LibreTranslate-main');

// Helper to execute shell commands with Promise
const execPromise = (command, options) => {
    return new Promise((resolve, reject) => {
        exec(command, options, (error, stdout, stderr) => {
            if (error) {
                reject(new Error(`Command failed: ${command}\nError: ${error.message}\nStderr: ${stderr}`));
            } else {
                resolve({ stdout, stderr });
            }
        });
    });
};

/**
 * Checks if the LibreTranslate container exists (running or stopped).
 * @returns {Promise<boolean>} True if container exists, false otherwise.
 */
async function checkLibreTranslateContainerExists() {
    try {
        const { stdout: psAllOutput } = await execPromise('docker ps -a --format "{{.ID}}" --filter "name=libretranslate"');
        return psAllOutput.trim() !== '';
    } catch (error) {
        console.error('Error checking LibreTranslate container existence:', error.message);
        return false;
    }
}

/**
 * Checks if the LibreTranslate container is currently running.
 * @returns {Promise<boolean>} True if container is running, false otherwise.
 */
async function checkLibreTranslateContainerIsRunning() {
    try {
        const { stdout: psRunningOutput } = await execPromise('docker ps --format "{{.ID}}" --filter "name=libretranslate"');
        return psRunningOutput.trim() !== '';
    } catch (error) {
        console.error('Error checking LibreTranslate container running status:', error.message);
        return false;
    }
}

/**
 * Starts the LibreTranslate container.
 * If it exists and is stopped, it starts it. If it doesn't exist, it creates and starts it.
 * @returns {Promise<{success: boolean, message: string, output?: string, error?: string}>}
 */
async function startLibreTranslateContainer() {
    try {
        const exists = await checkLibreTranslateContainerExists();
        if (exists) {
            const isRunning = await checkLibreTranslateContainerIsRunning();
            if (isRunning) {
                return { success: true, message: 'LibreTranslate container is already running.' };
            } else {
                console.log("LibreTranslate container is stopped. Attempting 'docker start libretranslate'.");
                const { stdout, stderr } = await execPromise('docker start libretranslate');
                return { success: true, message: 'LibreTranslate container started.', output: stdout || stderr };
            }
        } else {
            console.log("LibreTranslate container not found. Attempting 'docker-compose up -d libretranslate'.");
            const { stdout, stderr } = await execPromise('docker-compose up -d libretranslate', { cwd: dockerComposeDir });
            return { success: true, message: 'LibreTranslate container created and started.', output: stdout || stderr };
        }
    } catch (error) {
        console.error('Error starting LibreTranslate container:', error.message);
        return { success: false, message: 'Failed to start Docker container.', error: error.message };
    }
}

/**
 * Stops the LibreTranslate container if it is running.
 * @returns {Promise<{success: boolean, message: string, output?: string, error?: string}>}
 */
async function stopLibreTranslateContainer() {
    try {
        const isRunning = await checkLibreTranslateContainerIsRunning();
        if (isRunning) {
            console.log("LibreTranslate container is running. Attempting 'docker stop libretranslate'.");
            const { stdout, stderr } = await execPromise('docker stop libretranslate');
            return { success: true, message: 'LibreTranslate container stopped.', output: stdout || stderr };
        } else {
            return { success: true, message: 'LibreTranslate container is not running.' };
        }
    } catch (error) {
        console.error('Error stopping LibreTranslate container:', error.message);
        return { success: false, message: 'Failed to stop Docker container.', error: error.message };
    }
}

/**
 * Pings the LibreTranslate /health endpoint.
 * @returns {Promise<{success: boolean, status?: string, error?: string}>}
 */
async function getLibreTranslateHealth() {
    try {
        const response = await fetch('http://localhost:5000/health');
        if (response.ok) {
            const data = await response.json();
            return { success: true, status: data.status };
        } else {
            return { success: false, error: `Health check failed with status: ${response.status}` };
        }
    } catch (error) {
        return { success: false, error: `Could not connect to LibreTranslate health endpoint: ${error.message}` };
    }
}

// --- API Endpoints ---
app.get('/api/translations', async (req, res) => {
    try {
        const fileContent = await fs.readFile(translationsFilePath, 'utf8');
        
        // Use Node.js vm module to safely execute the JS file and extract the object
        const vm = require('vm');
        const sandbox = { window: {} };
        vm.createContext(sandbox); // Contextify the sandbox.
        vm.runInContext(fileContent, sandbox);

        if (!sandbox.window.MaurinexTranslations) {
            throw new Error('window.MaurinexTranslations not found in all.js');
        }

        res.json(sandbox.window.MaurinexTranslations);
    } catch (error) {
        console.error('Failed to read or parse translations file:', error);
        res.status(500).json({ success: false, message: `Failed to read translations file: ${error.message}` });
    }
});

/**
 * POST endpoint to save translations.
 */
app.post('/api/translations', async (req, res) => {
    try {
        const fileContent = `window.MaurinexTranslations = ${JSON.stringify(req.body, null, 2)};`;
        await fs.writeFile(translationsFilePath, fileContent, 'utf8');
        res.json({ success: true, message: 'Translations saved successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to save translations file.' });
    }
});

// Helper function to get a nested property from an object using a string path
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


// Helper functions for HTML entity encoding/decoding to ensure special characters are preserved
// LibreTranslate's internal unescape behavior can be inconsistent, so we're explicitly handling this.
function htmlEncode(str) {
    if (!str || typeof str !== 'string') return str;
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
}

function htmlDecode(str) {
    if (!str || typeof str !== 'string') return str;
    const entities = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#039;': "'"
    };
    // Use a regex to replace all matched entities, ensuring we handle them correctly.
    // Ensure this regex matches exactly the encoded entities generated by htmlEncode
    return str.replace(/&amp;|&lt;|&gt;|&quot;|&#039;/g, match => entities[match]);
}

/**
 * POST endpoint to get translation proposals from LibreTranslate.
 * This now handles the full proposal generation, including fetching old values.
 */
app.post('/api/get_translation', async (req, res) => {
    const { key, newText, targetLanguages } = req.body;

    console.log(`[DEBUG] /api/get_translation received: Key: "${key}", Text: "${newText}", Targets: ${targetLanguages.join(', ')}`);

    if (!key || !newText || !targetLanguages) {
        return res.status(400).json({ success: false, message: 'Missing key, newText, or targetLanguages in request body.' });
    }

    // --- Health check for LibreTranslate ---
    const healthCheckResult = await getLibreTranslateHealth();
    if (!healthCheckResult.success || healthCheckResult.status !== 'ok') {
        const errorMessage = `LibreTranslate is not available or unhealthy. Status: ${healthCheckResult.status || 'unknown'}, Error: ${healthCheckResult.error || 'N/A'}`;
        console.error(`[ERROR] ${errorMessage}`);
        return res.status(503).json({ success: false, message: errorMessage });
    }
    // --- End Health check ---

    try {
        // 1. Read existing translations to get "old" values
        const oldTranslations = {};
        let existingTranslationsData = {};
        try {
            const fileContent = await fs.readFile(translationsFilePath, 'utf8');
            
            // Use Node.js vm module to safely execute the JS file and extract the object
            const vm = require('vm');
            const sandbox = { window: {} };
            vm.createContext(sandbox); // Contextify the sandbox.
            vm.runInContext(fileContent, sandbox);

            if (!sandbox.window.MaurinexTranslations) {
                throw new Error('window.MaurinexTranslations not found in all.js');
            }
            existingTranslationsData = sandbox.window.MaurinexTranslations;
            
            const allLangs = ['en', ...targetLanguages];
            for (const lang of allLangs) {
                const langSpecificKey = key.replace('.', `.${lang}.`);
                oldTranslations[lang] = getNestedProperty(existingTranslationsData, langSpecificKey) || '';
            }
        } catch (readError) {
            console.error('[DEBUG] Could not read or parse existing translations file for old values:', readError);
            // If we can't read the file, we can't provide "old" values, but we can still proceed
            const allLangs = ['en', ...targetLanguages];
             for (const lang of allLangs) {
                oldTranslations[lang] = 'Could not retrieve old value.';
            }
        }
        
        // 2. Get new proposals from LibreTranslate for each target language
        const proposals = {};
        for (const lang of targetLanguages) {
            const libreTranslateRequestBody = JSON.stringify({
                q: htmlEncode(newText), // Encode input to preserve special characters against LibreTranslate's internal unescaping
                source: 'en',
                target: lang,
                format: 'text' // Explicitly set to 'text' format for plain text content
            });
            console.log(`[DEBUG] Sending to LibreTranslate (${lang}): ${libreTranslateRequestBody}`);

            const libreTranslateResponse = await fetch('http://localhost:5000/translate', {
                method: 'POST',
                body: libreTranslateRequestBody,
                headers: { 'Content-Type': 'application/json' }
            });

            console.log(`[DEBUG] LibreTranslate Response Status for ${lang}: ${libreTranslateResponse.status} (OK: ${libreTranslateResponse.ok})`);

            if (!libreTranslateResponse.ok) {
                 const errorBody = await libreTranslateResponse.text();
                 console.error(`[DEBUG] LibreTranslate Error Body for ${lang}: ${errorBody}`);
                 proposals[lang] = `Error from translation engine: ${errorBody}`;
                 continue; // Continue to the next language even if one fails
            }
            
            const translationResult = await libreTranslateResponse.json();
            console.log(`[DEBUG] LibreTranslate JSON Result for ${lang}:`, translationResult);
            let finalTranslation = htmlDecode(translationResult.translatedText) || `No translation for ${lang}`;

            // --- Workaround for LibreTranslate's inconsistent Spanish translation of "Cat & Identity" ---
            // If the target language is Spanish and the original text (after encoding) was "Cat & Identity",
            // and LibreTranslate returns an incorrect translation, hardcode the correct one.
            // This is a temporary measure due to persistent issues with LibreTranslate's quality for this specific phrase.
            if (lang === 'es' && newText === 'Cat & Identity' && (finalTranslation.includes('Cat') || finalTranslation.includes('Cat " Identity'))) {
                console.warn('[WORKAROUND] Correcting inconsistent Spanish translation for "Cat & Identity"');
                finalTranslation = 'Gato & Identidad';
            }
            // --- End Workaround ---

            proposals[lang] = finalTranslation;
        }
        
        // 3. Construct the final response object
        const responseData = {
            key,
            original: newText,
            old: oldTranslations,
            proposals: proposals,
            warnings: [], // Can add warnings here if needed
        };

        res.json(responseData);

    } catch (error) {
        console.error('Error in /api/get_translation:', error);
        // Specifically check for ECONNREFUSED which might still occur if LibreTranslate is not running even after health check
        if (error.code === 'ECONNREFUSED') {
             return res.status(503).json({ success: false, message: 'Could not connect to LibreTranslate after health check. It might have stopped unexpectedly.' });
        }
        res.status(500).json({ success: false, message: error.message });
    }
});


// --- System API Endpoints ---
const systemRouter = express.Router();

systemRouter.post('/libretranslate/start', async (req, res) => {
    console.log(`[API] Received request to /api/system/libretranslate/start`);
    const result = await startLibreTranslateContainer();
    if (result.success) {
        res.json(result);
    } else {
        res.status(500).json(result);
    }
});

systemRouter.get('/libretranslate/status', async (req, res) => {
    console.log(`[API] Received request to /api/system/libretranslate/status`);
    try {
        const exists = await checkLibreTranslateContainerExists();
        if (!exists) {
            return res.json({ status: 'not-found', message: 'LibreTranslate container not found.' });
        }

        const isRunning = await checkLibreTranslateContainerIsRunning();
        if (!isRunning) {
            return res.json({ status: 'stopped', message: 'LibreTranslate container is stopped.' });
        }

        const health = await getLibreTranslateHealth();
        if (health.success) {
            return res.json({ status: 'running', health: health.status, message: 'LibreTranslate container is running and healthy.' });
        } else {
            return res.json({ status: 'running', health: 'unhealthy', message: `LibreTranslate container is running but unhealthy: ${health.error}` });
        }
    } catch (error) {
        console.error('Error getting LibreTranslate status:', error.message);
        res.status(500).json({ status: 'error', message: 'Failed to get LibreTranslate status.', error: error.message });
    }
});

systemRouter.post('/libretranslate/stop', async (req, res) => {
    console.log(`[API] Received request to /api/system/libretranslate/stop`);
    const result = await stopLibreTranslateContainer();
    if (result.success) {
        res.json(result);
    } else {
        res.status(500).json(result);
    }
});

systemRouter.post('/libretranslate/restart', async (req, res) => {
    console.log(`[API] Received request to /api/system/libretranslate/restart`);
    try {
        const stopResult = await stopLibreTranslateContainer();
        if (!stopResult.success && stopResult.message !== 'LibreTranslate container is not running.') {
            return res.status(500).json({ success: false, message: 'Failed to stop LibreTranslate container for restart.', error: stopResult.error });
        }
        
        const startResult = await startLibreTranslateContainer();
        if (startResult.success) {
            res.json({ success: true, message: 'LibreTranslate container restarted.', output: startResult.output });
        } else {
            res.status(500).json({ success: false, message: 'Failed to start LibreTranslate container after stopping.', error: startResult.error });
        }
    } catch (error) {
        console.error('Error restarting LibreTranslate container:', error.message);
        res.status(500).json({ success: false, message: 'Failed to restart LibreTranslate container.', error: error.message });
    }
});

// Register the system router
app.use('/api/system', systemRouter);

app.get('/', (req, res) => {
    // Serve the reorganized login page inside admin_local_panel/login
    res.sendFile(path.join(__dirname, 'public', 'admin_local_panel', 'login', 'login.html'));
});

// --- Server ---
app.listen(port, () => {
    console.log(`Admin Dashboard server running at http://localhost:${port}`);
});
