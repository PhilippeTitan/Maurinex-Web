const express = require('express');
const cors = require('cors');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');

const execPromise = util.promisify(exec);
const app = express();
const port = 3001;

// --- Hardcoded Credentials ---
const ADMIN_PASSWORD = 'admin'; // For demonstration purposes
const SECRET_TOKEN = 'a3b6d9f8-8c1e-4b7f-9d3c-6a2b8e1d4f7c';

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Docker Control API (secured) ---
const dockerAPI = express.Router();

// --- Authentication Middleware ---
// Ensure middleware is declared before it's used by routes/routers
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Unauthorized: No token provided.' });
    }
    const token = authHeader.split(' ')[1];
    if (token !== SECRET_TOKEN) {
        return res.status(403).json({ success: false, message: 'Forbidden: Invalid token.' });
    }
    next();
};

dockerAPI.use(authMiddleware); // Apply auth to dockerAPI routes

class DockerCommandExecutor {
    constructor() {
        this.composeDir = path.join(__dirname, '../LibreTranslate-main/LibreTranslate-main');
        this.serviceName = 'libretranslate';
    }

    async #run(command) {
        try {
            const { stdout, stderr } = await execPromise(command, { cwd: this.composeDir });
            return { success: true, output: stdout || stderr };
        } catch (error) {
                console.error(`Exec error for command "${command}":`, error);
                // `error` from child_process may contain `stderr` and `stdout` properties.
                // Use those if available to avoid referencing undefined variables.
                return { success: false, message: error.message, error: (error.stderr || error.stdout || String(error)) };
        }
    }

    start() { return this.#run(`docker-compose up -d ${this.serviceName}`); }
    stop() { return this.#run(`docker-compose stop ${this.serviceName}`); }
    restart() { return this.#run(`docker-compose restart ${this.serviceName}`); }
    pull() { return this.#run(`docker-compose pull ${this.serviceName}`); }
    getLogs() { return this.#run(`docker-compose logs --tail 100 --no-color ${this.serviceName}`); }

    async getStatus() {
        // First try docker-compose ps (project-aware)
        const composeResult = await this.#run(`docker-compose ps ${this.serviceName}`);
        // Also probe plain `docker ps` to detect containers started outside of compose
        let dockerPsOutput = '';
        try {
            const { stdout } = await execPromise(`docker ps --format "{{.Names}}|{{.Status}}|{{.Image}}"`);
            dockerPsOutput = stdout || '';
        } catch (e) {
            dockerPsOutput = '';
        }

        // Determine running state by checking either compose output or docker ps lines
        const composeRunning = composeResult.success && (composeResult.output.includes('Up') || composeResult.output.toLowerCase().includes('running'));
        const dockerRunning = dockerPsOutput.split(/\r?\n/).some(line => {
            if (!line) return false;
            const parts = line.split('|');
            const name = (parts[0] || '').toLowerCase();
            const status = (parts[1] || '').toLowerCase();
            const image = (parts[2] || '').toLowerCase();
            return status.includes('up') && (name.includes('libretranslate') || image.includes('libretranslate'));
        });

        const isRunning = composeRunning || dockerRunning;
        const status = isRunning ? 'RUNNING' : 'STOPPED';
        const combinedOutput = `compose:\n${composeResult.output || ''}\n--- docker ps:\n${dockerPsOutput}`;
        return { success: true, status, output: combinedOutput };
    }

    async getMetrics() {
        try {
            const { stdout } = await execPromise(`docker ps --filter "name=libretranslate" --format "{{.Names}}"`);
            const containerName = stdout.trim().split('\n')[0];

            if (!containerName) {
                return { cpu: 'N/A', memory: 'N/A' };
            }

            const statsResult = await execPromise(`docker stats ${containerName} --no-stream --format "{{.CPUPerc}}|{{.MemUsage}}"`);
            const [cpu, memory] = statsResult.stdout.trim().split('|');
            return { cpu: cpu.trim(), memory: memory.trim() };

        } catch (error) {
            return { cpu: 'N/A', memory: 'N/A' };
        }
    }
}
const dockerExecutor = new DockerCommandExecutor();

// Docker API Endpoints
dockerAPI.post('/libretranslate/start', async (req, res) => res.json(await dockerExecutor.start()));
dockerAPI.post('/libretranslate/stop', async (req, res) => res.json(await dockerExecutor.stop()));
dockerAPI.post('/libretranslate/restart', async (req, res) => res.json(await dockerExecutor.restart()));
dockerAPI.post('/libretranslate/pull', async (req, res) => res.json(await dockerExecutor.pull()));
dockerAPI.get('/libretranslate/logs', async (req, res) => res.json(await dockerExecutor.getLogs()));
dockerAPI.get('/libretranslate/full-status', async (req, res) => {
    const status = await dockerExecutor.getStatus();
    const metrics = await dockerExecutor.getMetrics();
    res.json({
        success: status.success,
        status: status.status,
        metrics: metrics,
        output: status.output
    });
});

// Orchestration: ensure Docker daemon is running, then ensure libretranslate container is running
dockerAPI.post('/libretranslate/ensure-start', async (req, res) => {
    const composeDir = path.join(__dirname, '../LibreTranslate-main/LibreTranslate-main');

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    const isDockerAvailable = async () => {
        try {
            await execPromise('docker info');
            return true;
        } catch (e) {
            return false;
        }
    };

    const isLibreRunning = async () => {
        try {
            const { stdout } = await execPromise('docker ps --filter "name=libretranslate" --format "{{.Names}}"');
            return stdout && stdout.trim().length > 0;
        } catch (e) {
            return false;
        }
    };

    const startComposeLibre = async () => {
        try {
            return await execPromise('docker-compose up -d libretranslate', { cwd: composeDir });
        } catch (error) {
            return { error: error.message || String(error), stderr: (error.stderr || error.stdout || '') };
        }
    };

    const startContainerById = async (id) => {
        try {
            const out = await execPromise(`docker start ${id}`);
            return { success: true, output: out.stdout || out.stderr || String(out) };
        } catch (error) {
            return { success: false, error: error.message || String(error), stderr: (error.stderr || error.stdout || '') };
        }
    };

    const findContainerByName = async (name) => {
        try {
            const { stdout } = await execPromise(`docker ps -a --filter "name=${name}" --format "{{.ID}}"`);
            const id = stdout && stdout.trim().split(/\r?\n/)[0];
            return id || null;
        } catch (e) {
            return null;
        }
    };

    const isContainerHealthy = async (id) => {
        try {
            // Try health status if available
            const { stdout: healthOut } = await execPromise(`docker inspect --format '{{json .State.Health}}' ${id}`);
            if (healthOut && healthOut.trim() !== 'null') {
                const parsed = JSON.parse(healthOut);
                if (parsed && parsed.Status) return parsed.Status === 'healthy';
            }
        } catch (e) {
            // ignore, fall back to ps status
        }
        try {
            const { stdout } = await execPromise(`docker ps --filter "id=${id}" --format "{{.Status}}"`);
            return stdout && stdout.toLowerCase().includes('up');
        } catch (e) {
            return false;
        }
    };

    const startDockerDaemon = async () => {
        // Try service start first
        let result = await runPowerShell('Start-Service docker -ErrorAction SilentlyContinue');
        if (result && result.success) return { success: true, method: 'service', details: result };

        // Fallback to launching Docker Desktop executable
        const dockerDesktopPath = 'C:\\Program Files\\Docker\\Docker\\frontend\\Docker Desktop.exe';
        result = await runPowerShell(`Start-Process -FilePath \"${dockerDesktopPath}\" -WindowStyle Hidden`);
        if (result && result.success) return { success: true, method: 'desktop', details: result };

        return { success: false, message: 'Failed to start Docker daemon (service and Desktop launch failed)', details: result };
    };

    const report = { steps: [] };

    // 1) Ensure Docker daemon
    const dockerUp = await isDockerAvailable();
    report.steps.push({ check: 'docker_available_before', value: dockerUp });
    if (!dockerUp) {
        report.steps.push({ action: 'attempt_start_docker' });
        const startResult = await startDockerDaemon();
        report.steps.push({ actionResult: startResult });

        // Poll for docker availability up to ~30s
        let tries = 0;
        let available = false;
        while (tries < 15) {
            await sleep(2000);
            if (await isDockerAvailable()) { available = true; break; }
            tries++;
        }
        report.steps.push({ docker_available_after_start_attempt: available, tries });
        if (!available) {
            return res.status(500).json({ success: false, message: 'Docker daemon did not become available', report });
        }
    }

    // 2) Ensure libretranslate container
    // Allow caller to provide a specific container id to start
    const requestedId = req.body && req.body.containerId ? req.body.containerId : null;
    let containerId = null;

    // If an ID was provided, prefer it
    if (requestedId) {
        report.steps.push({ action: 'use_provided_container_id', id: requestedId });
        containerId = requestedId;
        const startRes = await startContainerById(containerId);
        report.steps.push({ startProvidedId: startRes });
    } else {
        // Try to find existing container by name
        const found = await findContainerByName('libretranslate');
        report.steps.push({ foundContainerByName: found });
        if (found) {
            containerId = found;
            report.steps.push({ action: 'start_found_container', id: containerId });
            const startRes = await startContainerById(containerId);
            report.steps.push({ startFoundId: startRes });
        } else {
            report.steps.push({ action: 'start_via_compose' });
            const composeResult = await startComposeLibre();
            report.steps.push({ composeResult });
            // After compose, try to find container id again
            const foundAfter = await findContainerByName('libretranslate');
            containerId = foundAfter;
            report.steps.push({ foundAfterCompose: foundAfter });
        }
    }

    // If no container id known at this point, fail
    if (!containerId) {
        return res.status(500).json({ success: false, message: 'Could not determine libretranslate container id', report });
    }

    // Poll for stabilization/health
    report.steps.push({ action: 'wait_for_health', id: containerId });
    let healthy = false;
    let tries = 0;
    while (tries < 30) { // up to ~60s
        await sleep(2000);
        if (await isContainerHealthy(containerId)) { healthy = true; break; }
        tries++;
    }
    report.steps.push({ healthy, tries });
    if (!healthy) {
        return res.status(500).json({ success: false, message: 'libretranslate container did not become healthy', report });
    }

    // All good
    report.steps.push({ libre_running_final_container: containerId, healthy: true });
    return res.json({ success: true, message: 'Docker and libretranslate are running and healthy', report, containerId });
});

// --- Login Endpoint (public) ---
// Place login route before mounting the protected /api router so it is not
// subject to the `authMiddleware` applied to `dockerAPI`.
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.json({ success: true, message: 'Login successful!' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid password.' });
    }
});

app.use('/api', dockerAPI); // Mount Docker API under /api prefix

// --- Helper: Run PowerShell commands (Windows) ---
const runPowerShell = async (psCommand) => {
    const safeCmd = psCommand.replace(/"/g, '\\"');
    const command = `powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "${safeCmd}"`;
    try {
        const { stdout, stderr } = await execPromise(command);
        return { success: true, stdout: stdout || '', stderr: stderr || '' };
    } catch (error) {
        return { success: false, message: error.message, stderr: (error.stderr || error.stdout || String(error)) };
    }
};

// --- Daemon control endpoints (Windows) ---
// These endpoints attempt to start/stop the Docker service, and fall back
// to launching/killing Docker Desktop. They require the backend process to
// have sufficient privileges to manage services or processes.
app.post('/api/docker-daemon/start', async (req, res) => {
    // Try starting docker service first
    let result = await runPowerShell('Start-Service docker -ErrorAction SilentlyContinue');
    if (result.success) return res.json({ success: true, message: 'Docker service started', details: result });

    // Fallback: launch Docker Desktop (if installed)
    const dockerDesktopPath = 'C:\\Program Files\\Docker\\Docker\\frontend\\Docker Desktop.exe';
    result = await runPowerShell(`Start-Process -FilePath \"${dockerDesktopPath}\" -WindowStyle Hidden`);
    if (result.success) return res.json({ success: true, message: 'Launched Docker Desktop (fallback)', details: result });

    return res.status(500).json({ success: false, message: 'Failed to start Docker (service and Desktop launch failed)', details: result });
});

app.post('/api/docker-daemon/stop', async (req, res) => {
    // Try stopping docker service first
    let result = await runPowerShell('Stop-Service docker -Force -ErrorAction SilentlyContinue');
    if (result.success) return res.json({ success: true, message: 'Docker service stopped', details: result });

    // Fallback: kill Docker Desktop process
    result = await runPowerShell("Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue | Stop-Process -Force");
    if (result.success) return res.json({ success: true, message: 'Stopped Docker Desktop (fallback)', details: result });

    return res.status(500).json({ success: false, message: 'Failed to stop Docker (service and Desktop stop failed)', details: result });
});

// --- Static Asset Serving ---
// Mount specific asset directories to unique URL prefixes
app.use('/login-assets', express.static(path.join(__dirname, '../Admin Panel (Local)/login panel')));
app.use('/admin-assets', express.static(path.join(__dirname, '../Admin Panel (Local)/Libre Viewer')));
app.use('/proposal-assets', express.static(path.join(__dirname, '../Admin Panel (Local)/Admin Proposal page')));
// Serve common project assets from the root of the main Maurinex Web project
app.use('/common-assets', express.static(path.join(__dirname, '../')));


// --- Static Asset Serving for Libre Viewer ---
// Serve public assets directly under /admin (for CSS, translations)
app.use('/admin', express.static(path.join(__dirname, '../Admin Panel (Local)/Libre Viewer/public')));
// Serve source files under /admin/src (for main.jsx and other components)
app.use('/admin/src', express.static(path.join(__dirname, '../Admin Panel (Local)/Libre Viewer/src')));

// --- Page Routing ---
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../Admin Panel (Local)/login panel/login.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../Admin Panel (Local)/Libre Viewer/index.html'));
});

app.get('/proposal', (req, res) => {
    res.sendFile(path.join(__dirname, '../Admin Panel (Local)/Admin Proposal page/admin-proposals.html'));
});


// --- Server Start ---
app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
  console.log('Admin password is "admin"');
  console.log('Login page: http://localhost:3001/');
});