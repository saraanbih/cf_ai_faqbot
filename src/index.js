// Main Worker entry point
export { ChatbotDO } from './chatbot.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve the chat interface
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response(HTML, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // Handle chat API requests
    if (url.pathname === '/api/chat' && request.method === 'POST') {
      try {
        const { message, sessionId } = await request.json();

        // Validate input
        if (!message || typeof message !== 'string') {
          return new Response(
            JSON.stringify({ error: 'Invalid message' }), 
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        // Get or create session ID
        const sid = sessionId || crypto.randomUUID();

        // Get Durable Object for this session
        const id = env.CHATBOT.idFromName(sid);
        const stub = env.CHATBOT.get(id);

        // Get conversation history
        const historyResponse = await stub.fetch('https://fake-host/history');
        const history = await historyResponse.json();

        // Format conversation for AI
        let conversationText = '';
        for (const msg of history) {
          const role = msg.role === 'user' ? 'User' : 'Assistant';
          conversationText += `${role}: ${msg.content}\n`;
        }

        // Build prompt with context
        const prompt = conversationText 
          ? `${conversationText}User: ${message}\nAssistant:`
          : `User: ${message}\nAssistant:`;

        // Call Workers AI
        const aiResponse = await env.AI.run(
          '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
          {
            messages: [
              {
                role: 'system',
                content: 'You are a helpful AI assistant. Provide clear, accurate, and concise answers. Maintain context from the conversation history.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            max_tokens: 512,
            temperature: 0.7,
            top_p: 0.9
          }
        );

        const aiMessage = aiResponse.response || 'I apologize, but I could not generate a response.';

        // Save messages to conversation history
        await stub.fetch('https://fake-host/add', {
          method: 'POST',
          body: JSON.stringify({ role: 'user', content: message })
        });

        await stub.fetch('https://fake-host/add', {
          method: 'POST',
          body: JSON.stringify({ role: 'assistant', content: aiMessage })
        });

        // Return response
        return new Response(
          JSON.stringify({ reply: aiMessage, sessionId: sid }),
          { headers: { 'Content-Type': 'application/json' } }
        );

      } catch (error) {
        console.error('Chat error:', error);
        return new Response(
          JSON.stringify({ 
            error: 'Failed to process message', 
            details: error.message 
          }), 
          { 
            status: 500, 
            headers: { 'Content-Type': 'application/json' } 
          }
        );
      }
    }

    // 404 for other routes
    return new Response('Not Found', { status: 404 });
  }
};

// Embedded HTML chat interface
const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI FAQ Chatbot</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .container {
      width: 90%;
      max-width: 600px;
      height: 80vh;
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
    }
    .messages {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      background: #f5f5f5;
    }
    .message {
      margin-bottom: 15px;
      display: flex;
      animation: fadeIn 0.3s;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .message.user {
      justify-content: flex-end;
    }
    .message .content {
      max-width: 70%;
      padding: 12px 16px;
      border-radius: 18px;
      word-wrap: break-word;
    }
    .message.user .content {
      background: #667eea;
      color: white;
    }
    .message.assistant .content {
      background: white;
      color: #333;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .input-area {
      padding: 20px;
      background: white;
      border-top: 1px solid #e0e0e0;
      display: flex;
      gap: 10px;
    }
    #messageInput {
      flex: 1;
      padding: 12px 16px;
      border: 2px solid #e0e0e0;
      border-radius: 25px;
      font-size: 16px;
      outline: none;
      transition: border-color 0.3s;
    }
    #messageInput:focus {
      border-color: #667eea;
    }
    #sendButton {
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 25px;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      transition: transform 0.2s;
    }
    #sendButton:hover {
      transform: scale(1.05);
    }
    #sendButton:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }
    .typing {
      display: none;
      padding: 12px 16px;
      background: white;
      border-radius: 18px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .typing.show {
      display: inline-block;
    }
    .typing span {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #667eea;
      margin: 0 2px;
      animation: typing 1.4s infinite;
    }
    .typing span:nth-child(2) { animation-delay: 0.2s; }
    .typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-10px); }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">AI FAQ Chatbot</div>
    <div class="messages" id="messages">
      <div class="message assistant">
        <div class="content">Hello! I'm your AI assistant. How can I help you today?</div>
      </div>
    </div>
    <div class="input-area">
      <input type="text" id="messageInput" placeholder="Type your message..." />
      <button id="sendButton">Send</button>
    </div>
  </div>

  <script>
    const messagesDiv = document.getElementById('messages');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    // Get or create session ID
    let sessionId = localStorage.getItem('chatSessionId');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('chatSessionId', sessionId);
    }

    function addMessage(role, content) {
      const messageDiv = document.createElement('div');
      messageDiv.className = \`message \${role}\`;
      messageDiv.innerHTML = \`<div class="content">\${content}</div>\`;
      messagesDiv.appendChild(messageDiv);
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function showTyping() {
      const typing = document.createElement('div');
      typing.className = 'message assistant';
      typing.id = 'typing-indicator';
      typing.innerHTML = \`<div class="typing show"><span></span><span></span><span></span></div>\`;
      messagesDiv.appendChild(typing);
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    function hideTyping() {
      const typing = document.getElementById('typing-indicator');
      if (typing) typing.remove();
    }

    async function sendMessage() {
      const message = messageInput.value.trim();
      if (!message) return;

      // Disable input
      messageInput.disabled = true;
      sendButton.disabled = true;

      // Show user message
      addMessage('user', message);
      messageInput.value = '';

      // Show typing indicator
      showTyping();

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, sessionId })
        });

        const data = await response.json();
        
        hideTyping();

        if (response.ok) {
          addMessage('assistant', data.reply);
          sessionId = data.sessionId;
        } else {
          addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
        }
      } catch (error) {
        hideTyping();
        addMessage('assistant', 'Sorry, I could not connect to the server. Please try again.');
        console.error('Error:', error);
      }

      // Re-enable input
      messageInput.disabled = false;
      sendButton.disabled = false;
      messageInput.focus();
    }

    sendButton.addEventListener('click', sendMessage);
    messageInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });

    // Focus input on load
    messageInput.focus();
  </script>
</body>
</html>`;