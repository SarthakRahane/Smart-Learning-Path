// ================================================================
//  PORTFOLIO FRONTEND — api-client.js
//
//  This file provides clean JavaScript functions for every
//  backend API endpoint.
//
//  Include this in any HTML page that needs backend features:
//    <script src="api-client.js"></script>
//
//  USAGE EXAMPLES:
//  ───────────────
//  // 1. Chat with PathBot
//  const res  = await API.chat("What projects are in this portfolio?");
//  console.log(res.reply); // "This portfolio showcases 12+ projects..."
//
//  // 2. Get project recommendations
//  const recs = await API.recommend(["Python", "React"], "intermediate");
//  recs.results.forEach(proj => console.log(proj.title));
//
//  // 3. Submit the contact form
//  const ok = await API.contact({ name:"Rahul", email:"r@e.com", message:"Hello!" });
//  console.log(ok.status); // "success"
//
//  // 4. Check if the backend is running
//  const health = await API.health();
//  console.log(health.status); // "Server is running! ✅"
// ================================================================

'use strict';

// ── Configuration ───────────────────────────────────────────────
// Change this if you run the backend on a different port or host.
// For production you would replace localhost:3000 with your domain.
const API_BASE_URL = 'http://localhost:3000/api';

// How long to wait before giving up on a request (milliseconds).
const REQUEST_TIMEOUT_MS = 15000; // 15 seconds

// ================================================================
//  CORE FETCH WRAPPER
//  All API calls go through this function.
//  It handles:
//    - Setting Content-Type header
//    - Timeout (AbortController)
//    - Network errors
//    - Non-2xx HTTP status codes
//    - Parsing JSON response
// ================================================================
async function apiFetch(endpoint, options = {}) {
  const url        = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();

  // Auto-cancel the request after REQUEST_TIMEOUT_MS milliseconds
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers  // allow callers to add extra headers
      },
      signal: controller.signal,
      ...options
    });

    clearTimeout(timeout);

    // Parse the JSON body regardless of status code
    const data = await response.json();

    // If the server returned a non-2xx code, throw a meaningful error
    if (!response.ok) {
      const errorMsg = data.message || data.error || `HTTP ${response.status}`;
      throw new Error(errorMsg);
    }

    return data;

  } catch (err) {
    clearTimeout(timeout);

    // Give a clear, human-readable error for the most common failure cases
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Is the backend server running on port 3000?');
    }
    if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
      throw new Error(
        'Cannot reach the backend server.\n' +
        'Make sure you have run "node server.js" in the /backend folder.'
      );
    }
    throw err; // re-throw other errors unchanged
  }
}

// ================================================================
//  API OBJECT
//  Each method corresponds to one backend endpoint.
// ================================================================
const API = {

  // ── Health check ─────────────────────────────────────────────
  // GET /api
  // Returns server info. Use to check if the backend is running.
  // Usage: const info = await API.health();
  async health() {
    return apiFetch('', { method: 'GET' });
  },

  // ── Chatbot ──────────────────────────────────────────────────
  // POST /api/chat
  // Sends a message and gets back a reply.
  //
  // @param {string}   message  - The user's message
  // @param {Array}    history  - Previous turns [{role, content}, ...]
  // @param {string}   apiKey   - Optional Claude API key for real AI
  // @returns {Object} { reply, source, chips }
  async chat(message, history = [], apiKey = '') {
    if (!message || message.trim() === '') {
      throw new Error('Message cannot be empty');
    }

    return apiFetch('/chat', {
      method: 'POST',
      body:   JSON.stringify({
        message: message.trim(),
        history: history,
        apiKey:  apiKey
      })
    });
  },

  // ── Project Recommender ───────────────────────────────────────
  // POST /api/recommend
  // Returns up to 5 project recommendations based on skills.
  //
  // @param {Array}  skills - e.g. ["Python", "React", "Machine Learning"]
  // @param {string} level  - "beginner" | "intermediate" | "advanced"
  // @param {string} domain - Optional: "web" | "ai" | "data" | "security"
  // @returns {Object} { count, results: [{ title, description, ... }] }
  async recommend(skills = [], level = '', domain = '') {
    if (!Array.isArray(skills) || skills.length === 0) {
      throw new Error('At least one skill is required');
    }

    return apiFetch('/recommend', {
      method: 'POST',
      body:   JSON.stringify({
        skills: skills,
        level:  level,
        domain: domain
      })
    });
  },

  // ── Contact Form ─────────────────────────────────────────────
  // POST /api/contact
  // Submits the contact form. Message is saved to messages.json.
  //
  // @param {Object} data - { name, email, message, subject?, type? }
  // @returns {Object} { status, message, messageId }
  async contact({ name, email, message, subject = '', type = 'general' }) {
    if (!name || !email || !message) {
      throw new Error('name, email, and message are all required');
    }

    return apiFetch('/contact', {
      method: 'POST',
      body:   JSON.stringify({ name, email, message, subject, type })
    });
  },

  // ── Get all messages (admin) ──────────────────────────────────
  // GET /api/contact
  // Returns all saved contact messages (newest first).
  async getMessages() {
    return apiFetch('/contact', { method: 'GET' });
  }
};

// ================================================================
//  CHATBOT WIDGET INTEGRATION
//  Helper functions to wire up the chat window UI to the backend.
//  Drop this code into your chatbot.html page script.
// ================================================================
const ChatbotWidget = {

  // Conversation history: array of {role, content} for API context
  history: [],

  // ── Send a message and display the reply ─────────────────────
  async sendMessage(userText, apiKey = '') {
    if (!userText.trim()) return;

    try {
      // Add the user message to history
      this.history.push({ role: 'user', content: userText });

      // Call the backend
      const result = await API.chat(userText, this.history, apiKey);

      // Add the bot reply to history
      this.history.push({ role: 'assistant', content: result.reply });

      // Keep history at max 20 entries (10 pairs) to save memory
      if (this.history.length > 20) {
        this.history = this.history.slice(this.history.length - 20);
      }

      return {
        reply:  result.reply,
        source: result.source,  // "claude" or "local"
        chips:  result.chips || []
      };

    } catch (err) {
      return {
        reply:  `Sorry, I couldn't connect to the server right now. Error: ${err.message}`,
        source: 'error',
        chips:  ['Try again', 'Contact page']
      };
    }
  },

  // ── Reset conversation ────────────────────────────────────────
  clearHistory() {
    this.history = [];
  }
};

// ================================================================
//  RECOMMENDER FORM INTEGRATION
//  Helper to wire the recommender form to the backend.
// ================================================================
const RecommenderWidget = {

  // ── Get recommendations and format for display ───────────────
  async getRecommendations(skills, level, domain = '') {
    try {
      const result = await API.recommend(skills, level, domain);
      return { success: true, data: result };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
};

// ================================================================
//  CONTACT FORM INTEGRATION
//  Helper to wire the contact form to the backend.
// ================================================================
const ContactFormWidget = {

  // ── Submit and handle response ────────────────────────────────
  async submit(formData) {
    try {
      const result = await API.contact(formData);
      return { success: true, data: result };
    } catch (err) {
      // Extract field-level errors if available
      let errorMessage = err.message;
      return { success: false, error: errorMessage };
    }
  }
};

// Make available globally (for inline script tags in HTML)
window.API              = API;
window.ChatbotWidget    = ChatbotWidget;
window.RecommenderWidget = RecommenderWidget;
window.ContactFormWidget = ContactFormWidget;
