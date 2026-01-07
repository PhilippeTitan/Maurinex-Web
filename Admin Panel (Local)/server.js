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

// Serve static files from the current directory
app.use(express.static(__dirname));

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
    const parts = inspect.stdout.trim().split('||');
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

const fs = require('fs');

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

  await runCmd('git add translations/all.js', { cwd: rootDir });

  

  // 2. Commit with a standardized message

  const commitMsg = `Admin Update: Sync translations [${new Date().toISOString()}]`;

  const commit = await runCmd(`git commit -m "${commitMsg}"`, { cwd: rootDir });

  

  // If nothing changed, we don't treat it as an error

  if (commit.err && !commit.stdout.includes('nothing to commit')) {

      console.error('[GIT] Commit failed:', commit.stderr);

      return { ok: false, error: commit.stderr };

  }



    // 3. Push to GitHub



    const push = await runCmd('git push', { cwd: rootDir });



    if (push.err) {



        const errorMsg = push.stderr || push.stdout || 'Unknown Git Error';



        console.error('[GIT] Push failed:', errorMsg);



        return { ok: false, error: errorMsg };



    }



  console.log('[GIT] Push successful.');

  return { ok: true, output: push.stdout };

}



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

// Tool Implementations
const toolFunctions = {
  read_file: async ({ file_path }) => {
    try {
      const safePath = path.resolve(__dirname, '..', file_path);
      if (!safePath.startsWith(path.resolve(__dirname, '..'))) return "Error: Access denied.";
      if (!fs.existsSync(safePath)) return "Error: File not found.";
      return fs.readFileSync(safePath, 'utf8');
    } catch (e) { return `Error: ${e.message}`; }
  },
  write_file: async ({ file_path, content }) => {
    try {
      const safePath = path.resolve(__dirname, '..', file_path);
      if (!safePath.startsWith(path.resolve(__dirname, '..'))) return "Error: Access denied.";
      const dir = path.dirname(safePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(safePath, content, 'utf8');
      return `Success: File written to ${file_path}`;
    } catch (e) { return `Error: ${e.message}`; }
  },
  propose_edit: async ({ file_path, description, code_content }) => {
    // This tool is a "Frontend Trigger". The server doesn't write anything.
    // It just returns a signal that the Frontend will catch to populate the Vault.
    return `PROPOSAL_STAGED:::${file_path}:::${description}:::${Buffer.from(code_content).toString('base64')}`;
  },
  run_shell_command: async ({ command }) => {
    try {
      return new Promise((resolve) => {
        exec(command, { maxBuffer: 10 * 1024 * 1024 }, (err, stdout, stderr) => {
          if (err) resolve(`Error: ${stderr || err.message}`);
          else resolve(stdout.trim() || "(No output)");
        });
      });
    } catch (e) { return `Execution Error: ${e.message}`; }
  },
  list_directory: async ({ dir_path }) => {
    try {
      const safePath = path.resolve(__dirname, '..', dir_path || '.');
      if (!safePath.startsWith(path.resolve(__dirname, '..'))) return "Error: Access denied.";
      return fs.readdirSync(safePath).join('\n');
    } catch (e) { return `Error: ${e.message}`; }
  }
};

// Tool Definitions (Schema)
const toolsDef = [
  {
    functionDeclarations: [
      {
        name: "read_file",
        description: "Reads the content of a file from the project",
        parameters: {
          type: "OBJECT",
          properties: {
            file_path: { type: "STRING", description: "Relative path to the file (e.g., 'index.html')" }
          },
          required: ["file_path"]
        }
      },
      {
        name: "write_file",
        description: "IMMEDIATE WRITE. Use ONLY if user explicitly says 'Force Write'. Otherwise use propose_edit.",
        parameters: {
          type: "OBJECT",
          properties: {
            file_path: { type: "STRING", description: "Relative path to the file" },
            content: { type: "STRING", description: "The full content to write" }
          },
          required: ["file_path", "content"]
        }
      },
      {
        name: "propose_edit",
        description: "Propose a change to a file. This adds the change to the user's Pending Vault for review.",
        parameters: {
          type: "OBJECT",
          properties: {
            file_path: { type: "STRING", description: "Relative path to the file" },
            description: { type: "STRING", description: "Short summary of change (e.g. 'Fix typo in H1')" },
            code_content: { type: "STRING", description: "The FULL new content of the file" }
          },
          required: ["file_path", "description", "code_content"]
        }
      },
      {
        name: "run_shell_command",
        description: "Executes a shell command on the server (e.g. docker ps, npm install)",
        parameters: {
          type: "OBJECT",
          properties: {
            command: { type: "STRING", description: "The command to execute" }
          },
          required: ["command"]
        }
      },
      {
        name: "list_directory",
        description: "Lists files in a directory",
        parameters: {
          type: "OBJECT",
          properties: {
            dir_path: { type: "STRING", description: "Relative path to directory (default: root)" }
          }
        }
      }
    ]
  }
];

// Initialize Gemini with Tools
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-exp",
  tools: toolsDef
});

const SYSTEM_PROMPT = `
You are the Maurinex Auto-Admin.
PWD: ${path.resolve(__dirname, '..')}
You can read/write files and execute shell commands to manage the system.
CRITICAL: When you want to modify a file, use the 'propose_edit' tool.
Do NOT use 'write_file' unless the user is specifically asking for a "Force Write".
Always read a file before proposing edits to ensure you have the full context.
Use 'run_shell_command' to check docker status or run system tasks.
`;
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    
    // Start Chat
    const chat = model.startChat({
      history: history || [],
      systemInstruction: SYSTEM_PROMPT
    });

    // 1. Send Message
    let result = await chat.sendMessage(message);
    let response = result.response;
    let functionCalls = response.functionCalls();

    // 2. Loop for multiple tool calls (Model might want to read, then write)
    let maxLoops = 5; 
    let finalReply = "";
    
    while (functionCalls && functionCalls.length > 0 && maxLoops > 0) {
      maxLoops--;
      const call = functionCalls[0];
      const name = call.name;
      const args = call.args;

      console.log(`[AI] Calling Tool: ${name}`);

      // Execute Tool
      let toolOutput = "Error: Tool not found";
      if (toolFunctions[name]) {
        toolOutput = await toolFunctions[name](args);
      }

      // Send result back
      result = await chat.sendMessage([
        {
          functionResponse: {
            name: name,
            response: { name: name, content: toolOutput }
          }
        }
      ]);
      
      response = result.response;
      functionCalls = response.functionCalls();
    }

    finalReply = response.text();
    res.json({ reply: finalReply });

  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ error: error.message });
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
