const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    console.error("Error: GEMINI_API_KEY not found in .env");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);
const MODELS = [
    "gemini-2.0-flash-exp", 
    "gemini-1.5-flash", 
    "gemini-1.5-flash-8b",
    "gemini-1.5-pro"
];

async function run(prompt) {
    if (!prompt) {
        console.log("Usage: gemini \"Your message here\"");
        return;
    }

    let lastError = null;

    for (const modelName of MODELS) {
        try {
            console.log("\x1b[33m%s\x1b[0m", `[AI Attempt: ${modelName}]`);
            const model = genAI.getGenerativeModel({ model: modelName });
            
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            
            console.log("\x1b[32m%s\x1b[0m", "\n--- AI RESPONSE ---");
            console.log(text);
            return; // Success!

        } catch (error) {
            lastError = error;
            const msg = error.message || "";
            
            if (msg.includes('429') || msg.includes('Quota') || msg.includes('Too Many Requests')) {
                console.warn(`\x1b[31m%s\x1b[0m`, `!! Quota exceeded for ${modelName}. Waiting 1.5s then trying fallback...`);
                await new Promise(resolve => setTimeout(resolve, 1500));
                continue; 
            }
            
            if (msg.includes('404') || msg.includes('not found')) {
                console.warn(`\x1b[31m%s\x1b[0m`, `!! Model ${modelName} not available. Trying fallback...`);
                continue;
            }

            // If it's a different error, stop
            console.error("\x1b[31m%s\x1b[0m", `AI Error (${modelName}):`, msg);
            break;
        }
    }

    console.error("\x1b[41m%s\x1b[0m", "\nFATAL: All AI models failed to respond. Check your internet or API key limits.");
}

const userPrompt = process.argv.slice(2).join(" ");
run(userPrompt);
