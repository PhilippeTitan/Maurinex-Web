// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const { exec } = require('child_process');
const path = require('path');

const app = express();
const port = 3000; // The local admin dashboard will run on this port

// --- Middleware ---
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// --- API Endpoints ---

/**
 * Endpoint to handle login attempts.
 * It checks the provided password against the ADMIN_PASSWORD environment variable.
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
 * It executes 'docker-compose up -d' from the correct directory.
 */
app.post('/api/start-libretranslate', (req, res) => {
    // IMPORTANT: The path to your docker-compose.yml file.
    // We navigate out of 'admin_dashboard' and into the 'LibreTranslate-main' directory.
    const dockerComposeDir = path.join(__dirname, '..', 'LibreTranslate-main', 'LibreTranslate-main');

    console.log(`Attempting to start LibreTranslate via docker-compose in: ${dockerComposeDir}`);

    // Execute the docker-compose command
    exec('docker-compose up -d', { cwd: dockerComposeDir }, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            // Send a detailed error response to the client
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

// --- Server ---
app.listen(port, () => {
    console.log(`Admin Dashboard server running at http://localhost:${port}`);
    console.log('Open this URL in your browser.');
});