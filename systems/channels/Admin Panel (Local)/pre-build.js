const fs = require('fs');
const path = require('path');

// Paths
const SOURCE_DIR = path.join(__dirname, '..', 'translations');
const DEST_DIR = path.join(__dirname, 'translations');

// Ensure destination exists
if (!fs.existsSync(DEST_DIR)) {
    console.log('[PRE-BUILD] Creating local translations directory...');
    fs.mkdirSync(DEST_DIR, { recursive: true });
}

// Copy all.js
const sourceFile = path.join(SOURCE_DIR, 'all.js');
const destFile = path.join(DEST_DIR, 'all.js');

if (fs.existsSync(sourceFile)) {
    console.log(`[PRE-BUILD] Copying master translation file:\n   From: ${sourceFile}\n   To:   ${destFile}`);
    fs.copyFileSync(sourceFile, destFile);
    console.log('[PRE-BUILD] Success. The app will now be packaged with current data.');
} else {
    console.error('[PRE-BUILD] ERROR: Could not find ../translations/all.js');
    process.exit(1);
}

