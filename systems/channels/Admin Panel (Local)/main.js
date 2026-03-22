const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// --- 1. Start the Local Server ---
// We import server.js directly. It executes immediately and starts listening.
// NOTE: server.js uses 'process.env.PORT' or defaults to 3000.
// If 3000 is busy, it tries 3001, etc.
// Since we require it in the same process, we rely on it running successfully.
try {
    require('./server.js');
} catch (err) {
    console.error('Failed to start internal server:', err);
}

// --- 2. Electron Window Logic ---
function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1440,
        height: 960,
        minWidth: 1000,
        minHeight: 700,
        title: 'Maurinex Admin Control',
        backgroundColor: '#09090b', // Matches the dark theme
        webPreferences: {
            nodeIntegration: false, // Security: Keep true context isolation
            contextIsolation: true,
            // Preload scripts could go here if we needed IPC
        },
        autoHideMenuBar: true,
        // icon: path.join(__dirname, 'assets/icon.png') // Add icon later
    });

    // Load the local server
    // We add a small delay to ensure Express is listening
    setTimeout(() => {
        mainWindow.loadURL('http://localhost:3000');
    }, 1000);

    // Open links in external browser instead of the app
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith('http:') || url.startsWith('https:')) {
            shell.openExternal(url);
            return { action: 'deny' };
        }
        return { action: 'allow' };
    });
}

// App Lifecycle
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
