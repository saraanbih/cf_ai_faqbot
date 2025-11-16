// Durable Object for managing conversation state
export class ChatbotDO {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.history = [];
  }

  async fetch(request) {
    const url = new URL(request.url);

    // Get conversation history
    if (url.pathname === '/history') {
      return new Response(JSON.stringify(this.history), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Add message to history
    if (url.pathname === '/add' && request.method === 'POST') {
      try {
        const message = await request.json();
        
        // Validate message structure
        if (!message.role || !message.content) {
          return new Response(
            JSON.stringify({ error: 'Invalid message format' }), 
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }

        // Add to history
        this.history.push({
          role: message.role,
          content: message.content,
          timestamp: Date.now()
        });

        // Keep only last 20 messages to prevent memory issues
        if (this.history.length > 20) {
          this.history = this.history.slice(-20);
        }

        // Persist to storage
        await this.state.storage.put('history', this.history);

        return new Response(JSON.stringify({ success: true }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (error) {
        return new Response(
          JSON.stringify({ error: 'Failed to add message' }), 
          { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // Clear conversation history
    if (url.pathname === '/clear' && request.method === 'POST') {
      this.history = [];
      await this.state.storage.delete('history');
      return new Response(JSON.stringify({ success: true }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not Found', { status: 404 });
  }

  // Initialize on first access
  async initialize() {
    const stored = await this.state.storage.get('history');
    if (stored) {
      this.history = stored;
    }
  }

  // Called when Durable Object is created or reactivated
  async alarm() {
    // Optional: implement cleanup logic here
    // For example, clear old conversations after inactivity
  }
}