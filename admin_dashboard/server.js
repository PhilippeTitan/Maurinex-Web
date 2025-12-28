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
// Serve dashboard-specific static files (e.g., index.html, dashboard.js)
app.use(express.static(path.join(__dirname, 'public')));
// Serve project-level static files (e.g., /translations/all.js)
app.use(express.static(path.join(__dirname, '..')));

app.use(express.json({ limit: '5mb' }));

// --- Paths ---
const translationsFilePath = path.join(__dirname, '..', 'translations', 'all.js');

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

/**
 * Endpoint to start the LibreTranslate Docker container.
 */
app.post('/api/start-libretranslate', (req, res) => {
    const dockerComposeDir = path.join(__dirname, '..', 'LibreTranslate-main', 'LibreTranslate-main');
    console.log(`Attempting to start LibreTranslate via docker-compose in: ${dockerComposeDir}`);

    exec('docker-compose up -d', { cwd: dockerComposeDir }, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            return res.status(500).json({ 
                success: false, message: 'Failed to start Docker container.',
                error: error.message, stderr: stderr
            });
        }
        res.json({ 
            success: true, message: 'LibreTranslate container is starting...',
            output: stdout || stderr
        });
    });
});

/**
 * GET endpoint to read translations.
 */
app.get('/api/translations', async (req, res) => {
    try {
        const fileContent = await fs.readFile(translationsFilePath, 'utf8');
        const jsonString = fileContent.replace('window.MaurinexTranslations =', '').trim().slice(0, -1);
        const translations = JSON.parse(jsonString);
        res.json(translations);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to read translations file.' });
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

/**
 * POST endpoint to get translation proposals from LibreTranslate.
 */
app.post('/api/propose-translation', async (req, res) => {
    const { text, target_lang } = req.body;
    if (!text || !target_lang) {
        return res.status(400).json({ success: false, message: 'Missing "text" or "target_lang" in request body.' });
    }

    try {
        const libreTranslateResponse = await fetch('http://localhost:5000/translate', {
            method: 'POST',
            body: JSON.stringify({
                q: text,
                source: 'en',
                target: target_lang,
                format: 'text'
            }),
            headers: { 'Content-Type': 'application/json' }
        });

        if (!libreTranslateResponse.ok) {
            const errorBody = await libreTranslateResponse.text();
            throw new Error(`LibreTranslate API responded with status ${libreTranslateResponse.status}: ${errorBody}`);
        }

        const translationResult = await libreTranslateResponse.json();
        res.json({ success: true, translatedText: translationResult.translatedText });

    } catch (error) {
        console.error('Error calling LibreTranslate API:', error);
        // Check for a connection error
        if (error.code === 'ECONNREFUSED') {
             return res.status(500).json({ success: false, message: 'Could not connect to LibreTranslate. Is the Docker container running?' });
        }
        res.status(500).json({ success: false, message: error.message });
    }
});


// --- Server ---
app.listen(port, () => {
    console.log(`Admin Dashboard server running at http://localhost:${port}`);
});
