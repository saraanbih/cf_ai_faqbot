# AI Prompts Used in cf_ai_faqbot

This document contains all AI prompts used in the development and operation of the FAQ chatbot.

## 1. System Prompt for FAQ Chatbot

**Purpose**: Define the chatbot's behavior and personality

**Prompt**:
```
You are a helpful AI assistant designed to answer questions accurately and concisely. 
You maintain context from previous messages in the conversation.
Be friendly, professional, and provide clear explanations.
If you don't know something, be honest about it.
Keep responses focused and relevant to the user's question.
```

**Used in**: `src/index.js` - sent as system message to Llama 3.3

---

## 2. Conversation Context Formatting

**Purpose**: Structure conversation history for the AI model

**Prompt Template**:
```
The following is a conversation between a user and an AI assistant.

Previous conversation:
{conversation_history}

User: {current_message}
Assistant:
```

**Used in**: `src/index.js` - formats chat history before sending to AI

**Variables**:
- `{conversation_history}`: Previous messages in format "User: X\nAssistant: Y"
- `{current_message}`: Current user input

---

## 3. Initial Greeting Prompt

**Purpose**: Generate a welcoming first message

**Prompt**:
```
Generate a brief, friendly greeting for a user starting a new chat session. 
Welcome them and let them know you're here to help answer their questions.
Keep it under 2 sentences.
```

**Used in**: When a new session is created (optional enhancement)

---

## 4. Error Handling Prompt

**Purpose**: Generate user-friendly error messages

**Prompt**:
```
Something went wrong while processing the request. 
Generate a polite apology message and suggest the user try again.
```

**Used in**: Error fallback in worker code

---

## 5. Context Window Management

**Purpose**: Summarize old conversation when approaching token limits

**Prompt**:
```
Summarize the following conversation in 2-3 sentences, preserving key context:

{long_conversation_history}

Summary:
```

**Used in**: `src/chatbot.js` - when conversation history exceeds 10 messages

---

## AI Model Configuration

**Model Used**: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`

**Parameters**:
- `max_tokens`: 512 (response length limit)
- `temperature`: 0.7 (balanced creativity)
- `top_p`: 0.9 (nucleus sampling)
- `stream`: false (complete response at once)

---

## Development Prompts (Used with AI Coding Assistants)

### Prompt 1: Initial Project Structure
```
Create a Cloudflare Workers project that uses:
- Workers AI with Llama 3.3
- Durable Objects for conversation state
- A simple HTML chat interface
- Session management with unique IDs

Structure it with proper separation of concerns.
```

### Prompt 2: Durable Object Implementation
```
Implement a Durable Object class that:
- Stores conversation history in memory
- Provides methods to add messages and retrieve history
- Limits history to last 20 messages to prevent memory issues
- Returns history as an array of {role, content} objects
```

### Prompt 3: Frontend Chat Interface
```
Create a minimal, clean chat UI with:
- Message display area with scrolling
- Input field and send button
- Auto-scroll to latest message
- Visual distinction between user and AI messages
- Session ID generation and persistence
```

### Prompt 4: Error Handling
```
Add comprehensive error handling for:
- AI API failures
- Network issues
- Durable Object initialization errors
- Invalid user input
Show user-friendly error messages in the UI
```

### Prompt 5: Deployment Configuration
```
Create a wrangler.toml configuration that:
- Defines the Workers AI binding
- Sets up Durable Object bindings
- Configures proper migration tags
- Uses appropriate compatibility dates
```

---

## Testing Prompts

### User Test Scenarios:
1. "What is Cloudflare?"
2. "Can you explain what you just said in simpler terms?"
3. "What did I ask you about before?"
4. "Tell me about edge computing"
5. "How does this chatbot work?"

**Expected Behavior**: AI should maintain context across all questions and provide relevant, coherent responses.

---

## Notes on Prompt Engineering

- **Context is crucial**: Always include conversation history for continuity
- **Token limits**: Monitor total tokens (history + new message) to stay under 4096
- **System prompts**: Define behavior clearly to avoid inconsistent responses
- **Temperature tuning**: 0.7 provides good balance between creativity and accuracy
- **Graceful degradation**: Have fallback responses for API failures

---

## Future Prompt Enhancements

1. **Personality customization**: Allow users to choose chatbot tone (formal/casual)
2. **Domain-specific knowledge**: Fine-tune prompts for specific FAQ topics
3. **Multi-language support**: Add language detection and response translation
4. **Context summarization**: Implement smart summarization for very long conversations

---

This document will be updated as new prompts are added or existing ones are refined.