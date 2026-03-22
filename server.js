const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const os = require('os');
const path = require('path');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// --- Static hosting (split systems) ---
// Keep root-level files (favicon, robots.txt, sitemap.xml, etc.)
app.use(express.static(__dirname));

// Assets (service owns /assets; channels uses /core-assets)
app.use('/assets', express.static(path.join(__dirname, 'systems', 'services', 'assets')));
app.use('/core-assets', express.static(path.join(__dirname, 'systems', 'channels', 'assets')));

// Service/portfolio system (public site)
app.use(express.static(path.join(__dirname, 'systems', 'services')));
app.use('/services', express.static(path.join(__dirname, 'systems', 'services', 'services')));
app.use('/checkout', express.static(path.join(__dirname, 'systems', 'services', 'checkout')));
app.use('/contact', express.static(path.join(__dirname, 'systems', 'services', 'contact')));
app.use('/legal', express.static(path.join(__dirname, 'systems', 'services', 'legal')));
app.use('/docs', express.static(path.join(__dirname, 'systems', 'services', 'docs')));

// Channels/missions system (web app + roles)
app.use('/social-assistance', express.static(path.join(__dirname, 'systems', 'channels', 'social-assistance')));
app.use('/hoster', express.static(path.join(__dirname, 'systems', 'channels', 'social-assistance', 'Hoster')));
app.use('/streamer', express.static(path.join(__dirname, 'systems', 'channels', 'social-assistance', 'Streamer')));
app.use('/login', express.static(path.join(__dirname, 'systems', 'channels', 'login')));
app.use('/profile', express.static(path.join(__dirname, 'systems', 'channels', 'profile')));

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'systems', 'services', 'index.html'));
});

app.get('/admin-proposals', (req, res) => {
  res.sendFile(path.join(__dirname, 'systems', 'channels', 'admin-proposals.html'));
});

function runCmd(cmd, opts = {}) {
  return new Promise((resolve) => {
    exec(cmd, { ...opts, maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({ err, stdout: stdout && stdout.toString(), stderr: stderr && stderr.toString() });
    });
  });
}

async function getContainerInfo(name) {
  // Try inspect first to get structured info
  const inspect = await runCmd(`docker inspect --format "{{.State.Running}}||{{.State.StartedAt}}||{{.Id}}" ${name}`);
  if (!inspect.err && inspect.stdout) {
    const parts = inspect.stdout.trim().split('||');
    return {
      exists: true,
      running: parts[0] === 'true',
      startedAt: parts[1] || null,
      id: parts[2] || null,
      raw: inspect.stdout.trim()
    };
  }

  // Fallback to docker ps parsing
  const ps = await runCmd(`docker ps -a --filter "name=${name}" --format "{{.ID}}|{{.Names}}|{{.Status}}"`);
  if (ps.stdout && ps.stdout.trim()) {
    const [id, names, status] = ps.stdout.trim().split('|');
    return {
      exists: true,
      running: status.toLowerCase().startsWith('up'),
      statusText: status,
      id: id
    };
  }

  return { exists: false };
}

app.get('/api/container/status', async (req, res) => {
  const name = req.query.name || 'libretranslate';
  const info = await getContainerInfo(name);
  res.json(info);
});

app.post('/api/container/start', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  // Try docker start
  let out = await runCmd(`docker start ${name}`);
  const info = await getContainerInfo(name);
  res.json({ ok: true, cmdOut: out.err ? out.stderr : out.stdout, info });
});

app.post('/api/container/stop', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  const info = await getContainerInfo(name);
  res.json({ ok: true, cmdOut: out.err ? out.stderr : out.stdout, info });
});

app.post('/api/container/restart', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  let out = await runCmd(`docker restart ${name}`);
  if (out.err || /Error/.test(out.stderr || '')) {
    out = await runCmd(`docker-compose restart ${name}`);
  }
  const info = await getContainerInfo(name);
  res.json({ ok: true, cmdOut: out.err ? out.stderr : out.stdout, info });
});

app.get('/api/docker/status', async (req, res) => {
  const out = await runCmd('docker info');
  res.json({ ok: !out.err && !/Error/.test(out.stderr || ''), raw: out.err ? out.stderr : out.stdout });
});

app.get('/api/metrics', async (req, res) => {
  try {
    const container = await getContainerInfo('libretranslate');
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPercent = Math.round((usedMem / totalMem) * 10000) / 100;
    const load = os.loadavg();

    // Simple CPU usage estimate using 1m load divided by CPU count
    const cpuCount = os.cpus().length || 1;
    const cpuPercent = Math.round(((load[0] / cpuCount) * 100) * 100) / 100; // two decimals

    // Attempt to calculate container uptime if possible
    let uptimeSeconds = null;
    if (container && container.startedAt) {
      const started = Date.parse(container.startedAt);
      if (!Number.isNaN(started)) {
        uptimeSeconds = Math.floor((Date.now() - started) / 1000);
      }
    }

    res.json({
      dockerOk: true,
      container,
      memory: { total: totalMem, free: freeMem, used: usedMem, usedPercent: memPercent },
      loadAvg: load,
      cpuPercent,
      containerUptimeSeconds: uptimeSeconds
    });
  } catch (error) {
    console.error('Error in /api/metrics:', error);
    res.status(500).json({ error: 'Failed to get metrics' });
  }
});

app.post('/api/translate', async (req, res) => {
  try {
    const { text, source, target } = req.body;
    if (!text || !source || !target) {
      return res.status(400).json({ error: 'Missing required parameters: text, source, target' });
    }

    const response = await axios.post('http://localhost:5000/translate', {
      q: text,
      source: source,
      target: target,
      format: 'text'
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error in /api/translate:', error.message);
    res.status(500).json({ error: 'Failed to translate' });
  }
});

const fs = require('fs');

function setNestedValue(obj, path, value) {
    const pathParts = path.split('.');
    let current = obj;
    for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        const arrayMatch = part.match(/(\w+)\[(\d+)\]/);
        if (arrayMatch) {
            const arrName = arrayMatch[1];
            const arrIndex = parseInt(arrayMatch[2], 10);
            if (!current[arrName]) current[arrName] = [];
            if (!current[arrName][arrIndex]) current[arrName][arrIndex] = {};
            current = current[arrName][arrIndex];
        } else {
            if (!current[part]) current[part] = {};
            current = current[part];
        }
    }
    const lastPart = pathParts[pathParts.length - 1];
    const lastArrayMatch = lastPart.match(/(\w+)\[(\d+)\]/);
    if (lastArrayMatch) {
        const arrName = lastArrayMatch[1];
        const arrIndex = parseInt(lastArrayMatch[2], 10);
        if (!current[arrName]) current[arrName] = [];
        current[arrName][arrIndex] = value;
    } else {
        current[lastPart] = value;
    }
}

app.post('/api/commitTranslation', async (req, res) => {
  try {
    console.log('---[/api/commitTranslation] Received request---');
    const { key, translations } = req.body;
    if (!key || !translations) {
      console.error('Missing required parameters');
      return res.status(400).json({ error: 'Missing required parameters: key, translations' });
    }
    console.log(`Base Key: ${key}`);

    const allJsPath = path.join(__dirname, 'all.js');
    let allJsContent = fs.readFileSync(allJsPath, 'utf8');

    const objectStartString = 'window.MaurinexTranslations = ';
    const startIndex = allJsContent.indexOf(objectStartString);
    const lastBraceIndex = allJsContent.lastIndexOf('}');
    
    if (startIndex === -1 || lastBraceIndex === -1) {
      return res.status(500).json({ error: 'Could not parse all.js content structure' });
    }

    const objectString = allJsContent.substring(startIndex + objectStartString.length, lastBraceIndex + 1);
    
    let translationsObject;
    try {
      // Use JSON.parse for safety and to avoid CSP issues with 'eval' or 'new Function'
      translationsObject = JSON.parse(objectString);
    } catch (e) {
      console.error('Failed to parse window.MaurinexTranslations as JSON:', e);
      return res.status(500).json({ error: 'Failed to parse existing translations data' });
    }

    // Apply updates for each language
    Object.keys(translations).forEach(lang => {
        // Adjust the key to match the language-specific path
        const fullKeyForLang = key.replace(/\.(en|es|fr|de|pt)\[(\d+)\]/g, (match, p1, p2) => `.${lang}[${p2}]`)
                               .replace(/^(translation)\.(en|es|fr|de|pt)\./, `$1.${lang}.`);
        
        console.log(`Committing: ${fullKeyForLang}`);

        if (fullKeyForLang.startsWith('translation.')) {
            // Handle core translations
            setNestedValue(translationsObject.translations, fullKeyForLang.substring('translation.'.length), translations[lang]);
        } else if (fullKeyForLang.startsWith('serviceDetails.')) {
            // Handle service details
            setNestedValue(translationsObject.serviceDetails, fullKeyForLang.substring('serviceDetails.'.length), translations[lang]);
        } else {
            // Fallback or handle other patterns if they exist
            setNestedValue(translationsObject.translations, fullKeyForLang, translations[lang]);
        }
    });

    const updatedTranslationsString = JSON.stringify(translationsObject, null, 2);
    const newAllJsContent = `window.MaurinexTranslations = ${updatedTranslationsString};`;
    
    const backupPath = allJsPath + '.bak';
    const tempPath = allJsPath + '.tmp';

    // Atomic write protection with backup
    try {
        fs.copyFileSync(allJsPath, backupPath);
        fs.writeFileSync(tempPath, newAllJsContent, 'utf8');
        fs.renameSync(tempPath, allJsPath);
        console.log('File write successful (atomic).');
        res.json({ success: true, message: 'Translations committed successfully!' });
    } catch (writeError) {
        console.error('Atomic write failed:', writeError);
        if (fs.existsSync(backupPath)) {
            fs.copyFileSync(backupPath, allJsPath);
            console.warn('Restored from backup.');
        }
        res.status(500).json({ error: 'Failed to save changes to all.js' });
    } finally {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    }

  } catch (error) {
    console.error('Error in /api/commitTranslation:', error);
    res.status(500).json({ error: 'Internal server error during commit' });
  }
});

const START_PORT = parseInt(process.env.PORT, 10) || 3000;

function tryListen(port, maxAttempts = 10) {
  const server = app.listen(port, () => console.log(`Backend API listening on http://localhost:${port}`));
  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      if (maxAttempts <= 0) {
        console.error(`Port ${port} in use and no more retry attempts left. Exiting.`);
        process.exit(1);
      } else {
        console.warn(`Port ${port} in use, trying ${port + 1}...`);
        setTimeout(() => tryListen(port + 1, maxAttempts - 1), 200);
      }
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

tryListen(START_PORT, 10);
