const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const os = require('os');
const path = require('path');
const axios = require('axios');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// --- LOG AGGREGATOR ---
const systemLogs = [];
const originalLog = console.log;
const originalError = console.error;

function pushLog(source, text, level = 'info') {
    systemLogs.push({
        source,
        text,
        level,
        timestamp: new Date().toISOString()
    });
    if (systemLogs.length > 100) systemLogs.shift();
}

console.log = (...args) => {
    pushLog('server', args.map(String).join(' '), 'info');
    originalLog(...args);
};
console.error = (...args) => {
    pushLog('server', args.map(String).join(' '), 'error');
    originalError(...args);
};

app.get('/api/system/logs', (req, res) => {
    // Collect Manager logs if file exists
    const managerLogPath = path.join(__dirname, 'manager_activity.log');
    let managerLogs = [];
    if (fs.existsSync(managerLogPath)) {
        try {
            const lines = fs.readFileSync(managerLogPath, 'utf8').split('\n').filter(Boolean);
            managerLogs = lines.map(l => ({ source: 'manager', text: l, timestamp: new Date().toISOString() }));
            // Clear the file after reading to avoid duplicate processing in the UI
            fs.writeFileSync(managerLogPath, '', 'utf8');
        } catch (e) {}
    }
    
    res.json({
        server: systemLogs,
        manager: managerLogs
    });
});

// Unique ID for this server instance
const bootId = Date.now().toString();

// Serve static files from the current directory
app.use(express.static(__dirname));

app.get('/api/system/info', (req, res) => {
  res.json({ bootId });
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'consolidated (concept).html'));
});

app.get('/admin-proposals', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-proposals.html'));
});

// LAW: Always serve the root translations to the admin panel
app.get('/all.js', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'translations', 'all.js'));
});

function runCmd(cmd, opts = {}) {
  return new Promise((resolve) => {
    exec(cmd, { ...opts, maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({ err, stdout: stdout && stdout.toString(), stderr: stderr && stderr.toString() });
    });
  });
}

async function getContainerInfo(name) {
  // Fetch Running state, StartedAt, ID, and Paused state
  const inspect = await runCmd(`docker inspect --format "{{.State.Running}}||{{.State.StartedAt}}||{{.Id}}||{{.State.Paused}}" ${name}`);
  if (!inspect.err && inspect.stdout) {
    const parts = inspect.stdout.replace(/\r/g, '').trim().split('||');
    return {
      exists: true,
      running: parts[0] === 'true',
      startedAt: parts[1] || null,
      id: parts[2] || null,
      paused: parts[3] === 'true',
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
      paused: status.toLowerCase().includes('paused'),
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
  const info = await getContainerInfo(name);
  
  if (info.exists && info.running && !info.paused) {
    return res.json({ ok: true, alreadyRunning: true, message: `Container '${name}' is already running.` });
  }

  let out = await runCmd(`docker start ${name}`);
  if (info.paused) out = await runCmd(`docker unpause ${name}`);

  const updatedInfo = await getContainerInfo(name);
  res.json({ ok: !out.err, cmdOut: out.err ? out.stderr : out.stdout, info: updatedInfo, message: out.err ? 'Failed to start container' : 'Container started successfully.' });
});

app.post('/api/container/stop', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  const info = await getContainerInfo(name);
  
  if (info.exists && !info.running) {
    return res.json({ ok: true, alreadyStopped: true, message: `Container '${name}' is already stopped.` });
  }
  if (!info.exists) {
    return res.json({ ok: false, message: `Container '${name}' does not exist.` });
  }

  let out = await runCmd(`docker stop ${name}`);
  const updatedInfo = await getContainerInfo(name);
  res.json({ ok: !out.err, cmdOut: out.err ? out.stderr : out.stdout, info: updatedInfo, message: out.err ? 'Failed to stop container' : 'Container stopped successfully.' });
});

app.post('/api/container/pause', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  const info = await getContainerInfo(name);
  if (!info.running) return res.json({ ok: false, message: 'Cannot pause a container that is not running.' });
  if (info.paused) return res.json({ ok: true, message: 'Container is already paused.' });

  const out = await runCmd(`docker pause ${name}`);
  res.json({ ok: !out.err, message: out.err ? 'Pause failed' : 'Container execution suspended (PAUSED)' });
});

app.post('/api/container/unpause', async (req, res) => {
  const name = req.body.name || 'libretranslate';
  const info = await getContainerInfo(name);

  if (!info.exists) {
      return res.json({ ok: false, message: `Container '${name}' does not exist.` });
  }

  if (!info.running) {
      return res.json({ ok: false, message: `Container is STOPPED. Use 'libre-start' to launch it.` });
  }

  if (!info.paused) {
      return res.json({ ok: true, message: 'Container is already active (not paused).' });
  }

  const out = await runCmd(`docker unpause ${name}`);
  res.json({ ok: !out.err, message: out.err ? 'Unpause failed' : 'Container execution resumed (ACTIVE)' });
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

function setNestedValue(obj, path, value) {
    const parts = path.split('.');
    let current = obj;
    for (let i = 0; i < parts.length - 1; i++) {
        let part = parts[i];
        
        const arrayMatch = part.match(/^(\w+)\[(\d+)\]$/);
        if (arrayMatch) {
            const name = arrayMatch[1];
            const index = parseInt(arrayMatch[2], 10);
            if (!current[name]) current[name] = [];
            if (!current[name][index]) current[name][index] = {};
            current = current[name][index];
        } else if (/^\d+$/.test(part)) {
            const index = parseInt(part, 10);
            if (!current[index]) current[index] = {};
            current = current[index];
        } else {
            if (!current[part]) current[part] = {};
            current = current[part];
        }
    }
    
    let last = parts[parts.length - 1];
    const lastArrayMatch = last.match(/^(\w+)\[(\d+)\]$/);
    
    const isDelete = value === "__DELETE_SIGNAL__";

    if (lastArrayMatch) {
        const name = lastArrayMatch[1];
        const index = parseInt(lastArrayMatch[2], 10);
        if (!current[name]) current[name] = [];
        
        if (isDelete) current[name].splice(index, 1);
        else current[name][index] = value;
    } else if (/^\d+$/.test(last)) {
        const index = parseInt(last, 10);
        if (isDelete) current.splice(index, 1);
        else current[index] = value;
    } else {
        if (!isDelete) current[last] = value;
        // Object property deletion could be added here if needed: else delete current[last];
    }
}

async function gitPushChanges() {
  const rootDir = path.join(__dirname, '..');
  console.log('[GIT] Initiating auto-push from project root...');

  // 1. Stage the specifically modified file
  const add = await runCmd('git add translations/all.js', { cwd: rootDir });
  if (add.err) {
    console.error('[GIT] Add failed:', add.stderr);
    return { ok: false, committed: false, pushed: false, stage: 'add', error: add.stderr };
  }

  // 2. Commit with a standardized message
  const commitMsg = `Admin Update: Sync translations [${new Date().toISOString()}]`;
  const commit = await runCmd(`git commit -m "${commitMsg}"`, { cwd: rootDir });
  
  let committed = true;
  if (commit.err) {
      if (commit.stdout.includes('nothing to commit') || commit.stderr.includes('nothing to commit')) {
          console.log('[GIT] Nothing to commit, proceeding to push check.');
          committed = false; // Not an error, but didn't commit new changes
      } else {
          console.error('[GIT] Commit failed:', commit.stderr);
          return { ok: false, committed: false, pushed: false, stage: 'commit', error: commit.stderr };
      }
  }

  // 3. Push to GitHub
  const push = await runCmd('git push', { cwd: rootDir });
  if (push.err) {
      const errorMsg = push.stderr || push.stdout || 'Unknown Git Error';
      console.error('[GIT] Push failed:', errorMsg);
      return { ok: false, committed, pushed: false, stage: 'push', error: errorMsg };
  }

  console.log('[GIT] Push successful.');
  return { ok: true, committed, pushed: true, stage: 'push', output: push.stdout };
}

// --- NEW: Bulk Patch Endpoint for AI Agent ---
app.post('/api/patch-translations', async (req, res) => {
  try {
    console.log('---[/api/patch-translations] Received bulk patch---');
    const { patches } = req.body; // Expects { "key": "value", "key2": "val2" }

    if (!patches || Object.keys(patches).length === 0) {
      return res.status(400).json({ error: 'No patches provided' });
    }

    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');
    let allJsContent = fs.readFileSync(allJsPath, 'utf8');

    const objectStartString = 'window.MaurinexTranslations = ';
    const startIndex = allJsContent.indexOf(objectStartString);
    const lastBraceIndex = allJsContent.lastIndexOf('}');
    
    if (startIndex === -1 || lastBraceIndex === -1) {
      return res.status(500).json({ error: 'Could not parse all.js' });
    }

    const objectString = allJsContent.substring(startIndex + objectStartString.length, lastBraceIndex + 1);
    let translationsObject = JSON.parse(objectString);

    // Apply all patches
    let applyCount = 0;
    Object.entries(patches).forEach(([fullKey, value]) => {
        // Special handling for legacy "translations.en.key" vs "serviceDetails..."
        // The setNestedValue function handles dot notation perfectly.
        setNestedValue(translationsObject, fullKey, value);
        applyCount++;
    });

    const updatedTranslationsString = JSON.stringify(translationsObject, null, 2);
    const newAllJsContent = `window.MaurinexTranslations = ${updatedTranslationsString};`;
    
    const backupPath = allJsPath + '.bak';
    const tempPath = allJsPath + '.tmp';

    try {
        if (fs.existsSync(allJsPath)) fs.copyFileSync(allJsPath, backupPath);
        fs.writeFileSync(tempPath, newAllJsContent, 'utf8');
        fs.renameSync(tempPath, allJsPath);
        
        // AUTO PUSH TO GITHUB
        const gitStatus = await gitPushChanges();
        
        res.json({ 
            success: true, 
            message: `Successfully applied ${applyCount} patches.`,
            git: gitStatus
        });
    } catch (writeError) {
        if (fs.existsSync(backupPath)) fs.copyFileSync(backupPath, allJsPath);
        res.status(500).json({ error: 'Failed to save changes' });
    } finally {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    }

  } catch (error) {
    console.error('Error in /api/patch-translations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/commitTranslation', async (req, res) => {

  try {

    console.log('---[/api/commitTranslation] Received request---');

    const { key, translations } = req.body;

    if (!key || !translations) {

      return res.status(400).json({ error: 'Missing required parameters' });

    }



    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');

    let allJsContent = fs.readFileSync(allJsPath, 'utf8');



    const objectStartString = 'window.MaurinexTranslations = ';

    const startIndex = allJsContent.indexOf(objectStartString);

    const lastBraceIndex = allJsContent.lastIndexOf('}');

    

    if (startIndex === -1 || lastBraceIndex === -1) {

      return res.status(500).json({ error: 'Could not parse all.js' });

    }



    const objectString = allJsContent.substring(startIndex + objectStartString.length, lastBraceIndex + 1);

    let translationsObject = JSON.parse(objectString);



    // Apply updates for each language independently

    Object.keys(translations).forEach(lang => {

        if (key.startsWith('serviceDetails.')) {

            const langPath = key.replace(/^serviceDetails\.(en|es|fr)/, lang); 

            let val = translations[lang];

            if (key.endsWith('.features') || key.endsWith('.priceRanges')) {

                val = val.split('\n').map(s => s.trim()).filter(Boolean);

            }

            setNestedValue(translationsObject.serviceDetails, langPath, val);

        } else if (key.startsWith('translations.')) {

            const langKey = key.replace(/^translations\.(en|es|fr)\./, '');

            if (!translationsObject.translations[lang]) translationsObject.translations[lang] = {};

            translationsObject.translations[lang][langKey] = translations[lang];

        }

    });



    const updatedTranslationsString = JSON.stringify(translationsObject, null, 2);

    const newAllJsContent = `window.MaurinexTranslations = ${updatedTranslationsString};`;

    

    const backupPath = allJsPath + '.bak';

    const tempPath = allJsPath + '.tmp';



    try {

        fs.copyFileSync(allJsPath, backupPath);

        fs.writeFileSync(tempPath, newAllJsContent, 'utf8');

        fs.renameSync(tempPath, allJsPath);

        

        // AUTO PUSH TO GITHUB

        const gitStatus = await gitPushChanges();

        

        res.json({ 

            success: true, 

            message: 'Translations committed successfully!',

            git: gitStatus

        });

    } catch (writeError) {

        if (fs.existsSync(backupPath)) fs.copyFileSync(backupPath, allJsPath);

        res.status(500).json({ error: 'Failed to save changes' });

    } finally {

        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);

    }

  } catch (error) {

    console.error('Error in /api/commitTranslation:', error);

    res.status(500).json({ error: 'Internal server error' });

  }

});



app.post('/api/update-translations', async (req, res) => {

  try {

    console.log('---[/api/update-translations] Received bulk save request---');

    const { data } = req.body;

    if (!data) {

      return res.status(400).json({ error: 'Missing data' });

    }



    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');

    const updatedTranslationsString = JSON.stringify(data, null, 2);

    const newAllJsContent = `window.MaurinexTranslations = ${updatedTranslationsString};`;

    

    const backupPath = allJsPath + '.bak';

    const tempPath = allJsPath + '.tmp';



    try {

        if (fs.existsSync(allJsPath)) fs.copyFileSync(allJsPath, backupPath);

        fs.writeFileSync(tempPath, newAllJsContent, 'utf8');

        fs.renameSync(tempPath, allJsPath);

        

        // AUTO PUSH TO GITHUB

        const gitStatus = await gitPushChanges();



        res.json({ 

            success: true, 

            message: 'All changes saved successfully!',

            git: gitStatus

        });

    } catch (writeError) {

        if (fs.existsSync(backupPath)) fs.copyFileSync(backupPath, allJsPath);

        res.status(500).json({ error: 'Failed to save' });

    } finally {

        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);

    }

  } catch (error) {

    console.error('Error in bulk save:', error);

    res.status(500).json({ error: 'Internal error' });

  }

});

app.post('/api/docker/start-app', async (req, res) => {
  const dockerPath = '"C:\\Program Files\\Docker\\Docker\\frontend\\Docker Desktop.exe"';
  
  // Check if process is already running
  const checkProcess = await runCmd('tasklist /FI "IMAGENAME eq Docker Desktop.exe" /NH');
  if (checkProcess.stdout && checkProcess.stdout.includes('Docker Desktop.exe')) {
    return res.json({ ok: true, alreadyRunning: true, message: 'Docker Desktop is already running.' });
  }

  console.log(`Attempting to launch Docker Desktop at: ${dockerPath}`);
  const out = await runCmd(`start "" ${dockerPath}`);
  res.json({ ok: !out.err, message: out.err ? 'Failed to launch Docker' : 'Docker Desktop launch sequence initiated' });
});

app.get('/api/translations/sync-verify', (req, res) => {
  try {
    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');
    if (!fs.existsSync(allJsPath)) return res.status(404).json({ error: 'all.js not found' });
    
    const content = fs.readFileSync(allJsPath, 'utf8');
    const match = content.match(/window\.MaurinexTranslations\s*=\s*(\{[\s\S]*\});/);
    if (!match) return res.status(500).json({ error: 'Could not parse all.js' });
    
    const data = JSON.parse(match[1]);
    const report = { coreTotal: 0, serviceTotal: 0, missing: { fr: [], es: [] } };
    
    // 1. Scan Core Translations
    const enCore = Object.keys(data.translations.en || {});
    report.coreTotal = enCore.length;
    
    ['fr', 'es'].forEach(lang => {
        enCore.forEach(key => {
            if (!data.translations[lang][key]) report.missing[lang].push(`CORE: ${key}`);
        });
    });

    // 2. Scan Service Details (Deep Scan)
    const enServices = data.serviceDetails.en || [];
    report.serviceTotal = enServices.length;

    ['fr', 'es'].forEach(lang => {
        const langServices = data.serviceDetails[lang] || [];
        enServices.forEach((cat, cIdx) => {
            if (!langServices[cIdx]) {
                report.missing[lang].push(`SERVICE: Category[${cIdx}] missing entirely`);
                return;
            }
            // Check sub-services
            cat.services.forEach((svc, sIdx) => {
                if (!langServices[cIdx].services[sIdx]) {
                    report.missing[lang].push(`SERVICE: Cat[${cIdx}] > Item[${sIdx}] missing`);
                }
            });
        });
    });
    
    res.json({ ok: true, report });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/translations/backup', (req, res) => {
  try {
    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');
    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `all_backup_${timestamp}.js`);
    
    fs.copyFileSync(allJsPath, backupPath);
    res.json({ ok: true, filename: path.basename(backupPath) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/translations/current', (req, res) => {
  try {
    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');
    if (!fs.existsSync(allJsPath)) return res.status(404).json({ error: 'all.js not found' });
    
    const content = fs.readFileSync(allJsPath, 'utf8');
    const match = content.match(/window\.MaurinexTranslations\s*=\s*(\{[\s\S]*\});/);
    if (!match) return res.status(500).json({ error: 'Could not parse all.js' });
    
    res.json(JSON.parse(match[1]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/translations/cleanup-backups', (req, res) => {
  try {
    const allJsPath = path.join(__dirname, '..', 'translations', 'all.js');
    const backupPath = allJsPath + '.bak';
    
    if (fs.existsSync(backupPath)) {
      fs.unlinkSync(backupPath);
      console.log('[CLEANUP] Backup file deleted.');
      res.json({ ok: true, message: 'Backup file removed successfully.' });
    } else {
      res.json({ ok: true, message: 'No backup file found to delete.' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// AI AGENT INFRASTRUCTURE
// ==========================================

// Tool functions moved to watchdog
const toolFunctions = {};

// Tool defs moved to watchdog
const toolsDef = [];

// ==========================================
// TERMINAL BRIDGE (REAL SHELL)
// ==========================================

const { spawn } = require('child_process');

app.post('/api/terminal/run', async (req, res) => {
    const { command } = req.body;
    if (!command) return res.status(400).json({ error: 'No command provided' });

    console.log(`[TERMINAL] Executing: ${command}`);
    const rootDir = path.join(__dirname, '..');
    
    // Windows specific spawn logic
    const child = spawn('cmd.exe', ['/c', command], { cwd: rootDir });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', (data) => { stdout += data.toString(); });
    child.stderr.on('data', (data) => { stderr += data.toString(); });
    child.on('close', (code) => {
        res.json({ stdout, stderr, code, error: code !== 0 && !stdout ? stderr || 'Command failed' : null });
    });
});

app.post('/api/terminal/elevated', async (req, res) => {
    const { command, args } = req.body;
    if (!command) return res.status(400).json({ error: 'No path/command provided' });

    console.log(`[ELEVATED] Requesting Admin for: ${command}`);
    
    // Construct PS command: omit -ArgumentList if empty
    const argPart = args ? `-ArgumentList '${args}' ` : '';
    const psCmd = `powershell -Command "Start-Process '${command}' ${argPart}-Verb RunAs"`;
    
    const { exec } = require('child_process');
    exec(psCmd, (err, stdout, stderr) => {
        if (err) return res.status(500).json({ error: stderr || err.message });
        res.json({ ok: true, status: 'uac_prompt_triggered' });
    });
});

// ==========================================
// THE SHADOW BRIDGE (DIRECT LINE TO AGENT)
// ==========================================

const SHADOW_INBOX = path.join(__dirname, 'shadow_inbox.json');
const SHADOW_OUTBOX = path.join(__dirname, 'shadow_outbox.json');

app.post('/api/terminal/agent', async (req, res) => {
    const { command } = req.body;
    
    // Save the user's command for the VIP Agent (Me)
    const request = {
        command,
        timestamp: new Date().toISOString(),
        status: 'awaiting_agent'
    };
    
    fs.writeFileSync(SHADOW_INBOX, JSON.stringify(request, null, 2));
    
    // Clear outbox so UI knows we are waiting
    if (fs.existsSync(SHADOW_OUTBOX)) fs.unlinkSync(SHADOW_OUTBOX);
    
    console.log(`[SHADOW] Command transmitted to VIP Agent: ${command}`);
    res.json({ status: 'transmitted' });
});

app.get('/api/terminal/outbox', (req, res) => {
    try {
        if (fs.existsSync(SHADOW_OUTBOX)) {
            let content = fs.readFileSync(SHADOW_OUTBOX, 'utf8');
            // Remove BOM and any leading/trailing whitespace
            content = content.replace(/^\uFEFF/, '').trim();
            
            if (!content) {
                return res.json({ status: 'waiting', detail: 'outbox_empty' });
            }
            const data = JSON.parse(content);
            res.json(data);
        } else {
            res.json({ status: 'waiting' });
        }
    } catch (e) {
        console.error('[SERVER] Error reading outbox:', e.message);
        res.json({ status: 'waiting', detail: 'read_error', error: e.message });
    }
});

let backendIsSummoning = false;

async function isAgentRunning() {
    const heartbeatPath = path.join(__dirname, 'heartbeat.json');
    if (!fs.existsSync(heartbeatPath)) return false;

    try {
        const stats = fs.statSync(heartbeatPath);
        const lastUpdate = stats.mtimeMs;
        const now = Date.now();
        // Fresh if updated in the last 15 seconds
        return (now - lastUpdate) < 15000;
    } catch (e) {
        return false;
    }
}

app.get('/api/agent/status', async (req, res) => {
    const active = await isAgentRunning();
    res.json({ active });
});

app.post('/api/agent/summon', async (req, res) => {
    if (backendIsSummoning) {
        return res.json({ ok: true, status: 'summon_in_progress', message: 'Agent is already starting...' });
    }

    if (await isAgentRunning()) {
        return res.json({ ok: true, status: 'already_active', message: 'Agent bridge is already running.' });
    }

    backendIsSummoning = true;
    // Auto-reset lock after 10 seconds (fail-safe)
    setTimeout(() => { backendIsSummoning = false; }, 10000);

    const summonScript = path.join(__dirname, 'summon_agent.ps1');
    console.log(`[SUMMON] Launching Agent via PS (Hidden): ${summonScript}`);
    
    const { exec } = require('child_process');
    const psCmd = `powershell -Command "Start-Process powershell -ArgumentList '-ExecutionPolicy', 'Bypass', '-File', '\"\"${summonScript}\"\"' -WindowStyle Hidden"`;
    
    exec(psCmd, (err) => {
        if (err) {
            console.error('[SUMMON] PowerShell Execution Error:', err);
            backendIsSummoning = false;
        }
    });
    
    res.json({ ok: true, status: 'summoning_initiated' });
});

app.post('/api/agent/kill', async (req, res) => {
    const cmd = `powershell -Command "Get-Process | Where-Object {$_.MainWindowTitle -like '*MAURINEX VIP AGENT BRIDGE*'} | Stop-Process -Force"`;
    exec(cmd, (err) => {
        // We don't strictly check for error because if the process isn't there, it 'fails' but the outcome is the same
        res.json({ ok: true, message: 'Agent termination signal sent.' });
    });
});

app.post('/api/server/kill', (req, res) => {
    res.json({ ok: true, message: 'Server shutting down...' });
    console.log('[SYSTEM] Shutdown requested via UI. Exiting in 1s...');
    setTimeout(() => {
        process.exit(0);
    }, 1000);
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
