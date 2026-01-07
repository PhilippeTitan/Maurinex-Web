const chatWindow = document.getElementById('chat-window');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

let chatHistory = [];

// Helper: Add message to UI
function addMessage(text, sender = 'ai') {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerHTML = text;
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return msgDiv;
}

// Helper: Show typing indicator
function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai typing-indicator';
    typingDiv.innerHTML = '<div class="typing"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>';
    chatWindow.appendChild(typingDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return typingDiv;
}

// Main Chat Function
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Add User Message to UI & History
    addMessage(text, 'user');
    chatHistory.push({ role: 'user', parts: [{ text }] });
    userInput.value = '';

    const typing = showTyping();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, history: chatHistory.slice(0, -1) }) // Send history excluding the latest msg
        });

        const data = await response.json();
        typing.remove();

        if (data.error) {
            addMessage(`Error: ${data.error}`, 'system');
            return;
        }

        // Add AI response to UI & History
        addMessage(data.reply, 'ai');
        chatHistory.push({ role: 'model', parts: [{ text: data.reply }] });

    } catch (err) {
        typing.remove();
        addMessage(`Connection failed: ${err.message}`, 'system');
    }
}

// Listeners
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});
