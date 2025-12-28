// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const port = 3000; // The local admin dashboard will run on this port

// --- Middleware ---
app.use(express.static(path.join(__dirname, 'public')));
// Increase the limit to handle potentially large translation files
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
                success: false, 
                message: 'Failed to start Docker container.',
                error: error.message,
                stderr: stderr
            });
        }
        
        console.log(`stdout: ${stdout}`);
        if (stderr) {
            console.error(`stderr: ${stderr}`);
        }

        res.json({ 
            success: true, 
            message: 'LibreTranslate container is starting...',
            output: stdout || stderr
        });
    });
});

/**
 * GET endpoint to read and parse the translations file.
 */
app.get('/api/translations', async (req, res) => {
    try {
        const fileContent = await fs.readFile(translationsFilePath, 'utf8');
        // Isolate the JSON object from the JavaScript file
        const jsonString = fileContent.replace('window.MaurinexTranslations =', '').trim().slice(0, -1); // remove trailing semicolon
        const translations = JSON.parse(jsonString);
        res.json(translations);
    } catch (error) {
        console.error('Error reading translations file:', error);
        res.status(500).json({ success: false, message: 'Failed to read translations file.' });
    }
});

/**
 * POST endpoint to save the updated translations file.
 */
app.post('/api/translations', async (req, res) => {
    try {
        const updatedTranslations = req.body;
        if (!updatedTranslations) {
            return res.status(400).json({ success: false, message: 'No translation data provided.' });
        }

        // Format the data back into the JavaScript file structure
        const fileContent = `window.MaurinexTranslations = ${JSON.stringify(updatedTranslations, null, 2)};`;

        await fs.writeFile(translationsFilePath, fileContent, 'utf8');
        res.json({ success: true, message: 'Translations saved successfully.' });
    } catch (error) {
        console.error('Error writing translations file:', error);
        res.status(500).json({ success: false, message: 'Failed to save translations file.' });
    }
});


// --- Server ---
app.listen(port, () => {
    console.log(`Admin Dashboard server running at http://localhost:${port}`);
    console.log('Open this URL in your browser.');
});
