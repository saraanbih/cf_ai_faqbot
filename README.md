# cf_ai_faqbot

## AI-Powered FAQ Chatbot with Conversation Memory

An intelligent chatbot built on Cloudflare's edge infrastructure that answers questions using Llama 3.3 while maintaining conversation context across multiple interactions.

### Features

- **Intelligent Responses**: Powered by Llama 3.3 70B on Cloudflare Workers AI
- **Conversation Memory**: Persistent chat history using Durable Objects
- **Real-time Chat**: Interactive web interface for seamless communication
- **Edge Performance**: Deployed globally on Cloudflare's network
- **Session Management**: Each user gets a unique conversation context

### Architecture

- **LLM**: Llama 3.3 70B Instruct (via Workers AI)
- **Backend**: Cloudflare Workers for request handling
- **State Management**: Durable Objects for conversation persistence
- **Frontend**: Static HTML/JavaScript hosted on Cloudflare Pages
- **Memory**: In-memory conversation history per session

### Prerequisites

- Node.js 16+ installed
- Cloudflare account (free tier works)
- Git installed

### Local Development Setup

1. **Clone the repository**
```bash
git clone https://github.com/saraanbih/cf_ai_faqbot.git
cd cf_ai_faqbot
```

2. **Install dependencies**
```bash
npm install
```

3. **Login to Cloudflare**
```bash
npx wrangler login
```

4. **Start local development server**
```bash
npx wrangler dev
```

5. **Open in browser**
Navigate to `http://localhost:8787` and start chatting!

### Deployment

1. **Deploy to Cloudflare**
```bash
npx wrangler deploy
```

2. **Access your live chatbot**
Your chatbot will be available at: `https://cf-ai-faqbot.YOUR_SUBDOMAIN.workers.dev`

### Project Structure

```
cf_ai_faqbot/
├── src/
│   ├── index.js           # Main Worker entry point
│   └── chatbot.js         # Durable Object for conversation state
├── public/
│   └── index.html         # Chat interface
├── wrangler.toml          # Cloudflare configuration
├── package.json           # Dependencies
├── README.md              # This file
└── PROMPTS.md            # AI prompts documentation
```

### Testing the Chatbot

1. Open the chat interface in your browser
2. Type a question like "What is Cloudflare?"
3. The AI will respond using context from the conversation
4. Continue the conversation - it remembers previous messages
5. Refresh the page - your session persists via Durable Objects

### Configuration

Edit `wrangler.toml` to customize:
- Worker name
- Route patterns
- AI model selection
- Durable Object bindings

### How It Works

1. User sends a message through the web interface
2. Worker receives the request with session ID
3. Durable Object retrieves conversation history for that session
4. History is sent to Llama 3.3 for context-aware response
5. AI generates response based on full conversation
6. New messages are saved to Durable Object
7. Response is sent back to user

### API Endpoints

**POST /api/chat**
- Body: `{ "message": "user question", "sessionId": "unique-id" }`
- Response: `{ "reply": "AI response", "sessionId": "unique-id" }`

**GET /**
- Returns the chat interface HTML

### Environment Variables

No environment variables needed! Everything is configured in `wrangler.toml`.

### Troubleshooting

**"AI binding not found"**
- Make sure you're logged into Cloudflare: `npx wrangler login`
- Verify `wrangler.toml` has the `[ai]` binding

**"Durable Object not found"**
- Run migrations: `npx wrangler deploy`
- Check `wrangler.toml` has correct Durable Object configuration

**Chat not loading**
- Check browser console for errors
- Verify Worker is deployed: `npx wrangler tail`

### Contributing

This is a submission project for the Cloudflare internship program. Feel free to fork and modify for your own use!

### Useful Links

- [Cloudflare Workers AI Documentation](https://developers.cloudflare.com/workers-ai/)
- [Durable Objects Guide](https://developers.cloudflare.com/durable-objects/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/)

---

Built using Cloudflare's edge platform