const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
require('dotenv').config();

// CONFIG
const SHADOW_INBOX = path.join(__dirname, 'Admin Panel (Local)', 'shadow_inbox.json');
const SHADOW_OUTBOX = path.join(__dirname, 'Admin Panel (Local)', 'shadow_outbox.json');
const MEMORY_FILE = path.join(__dirname, 'AGENT_MEMORY.md');

// TOOL IMPLEMENTATIONS
const tools = {
    read_file: (args) => {
        const p = path.resolve(__dirname, args.file_path);
        return fs.readFileSync(p, 'utf8');
    },
    write_file: (args) => {
        const p = path.resolve(__dirname, args.file_path);
        fs.writeFileSync(p, args.content, 'utf8');
        return `Success: Wrote to ${args.file_path}`;
    },
    run_shell_command: (args) => {
        return new Promise((resolve) => {
            exec(args.command, { cwd: __dirname }, (err, stdout, stderr) => {
                resolve(stdout || stderr || (err ? err.message : "Success (no output)"));
            });
        });
    },
    list_directory: (args) => {
        const p = path.resolve(__dirname, args.dir_path || '.');
        return fs.readdirSync(p).join('\n');
    }
};

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
    model: "gemini-2.0-flash-exp",
    systemInstruction: "You are the Maurinex VIP Agent Clone. Your goal is to assist the user via the Shadow Bridge. Use your tools to manage the project. Always check AGENT_MEMORY.md for context."
});

async function handleCommand(cmd) {
    console.log(`[AGENT] Processing: ${cmd}`);
    try {
        const result = await model.generateContent(cmd);
        const response = await result.response;
        const reply = response.text();

        // Write to outbox
        const output = {
            status: 'replied',
            reply: reply,
            timestamp: new Date().toISOString()
        };
        fs.writeFileSync(SHADOW_OUTBOX, JSON.stringify(output, null, 2));
        console.log(`[AGENT] Reply sent.`);
    } catch (e) {
        console.error("[AGENT] Error:", e);
    }
}

async function start() {
    console.log("---------------------------------------");
    console.log("   MAURINEX VIP AGENT (TWIN) ACTIVE    ");
    console.log("---------------------------------------");
    console.log("Monitoring Shadow Bridge...");

    // Main Polling Loop
    setInterval(async () => {
        if (fs.existsSync(SHADOW_INBOX)) {
            const data = JSON.parse(fs.readFileSync(SHADOW_INBOX, 'utf8'));
            if (data.status === 'awaiting_agent') {
                // Set status to processing so we don't double-trigger
                data.status = 'processing';
                fs.writeFileSync(SHADOW_INBOX, JSON.stringify(data));
                
                await handleCommand(data.command);
                
                // Cleanup inbox
                fs.unlinkSync(SHADOW_INBOX);
            }
        }
    }, 2000);
}

start();
