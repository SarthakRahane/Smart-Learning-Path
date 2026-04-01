/* ================================================================
   PORTFOLIO — nav-inject.js  (single file for ALL pages)
   All pages live at the same root level, so paths are flat.
   Injects: Navbar + Floating ChatBot FAB + Chat Window
   ================================================================ */

(function injectSharedUI() {

  /* ── 1. NAVBAR ─────────────────────────────────────────────── */
  var navHTML = `
<nav class="navbar" id="navbar">
  <div class="nav-inner">
    <a href="index.html" class="nav-brand">
      <div class="brand-icon">P</div>
      Portfolio
    </a>
    <button class="burger" id="burger" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
    <ul class="nav-links" id="navLinks">
      <li><a href="index.html"       class="nav-link" data-page="index.html">Home</a></li>
      <li><a href="about.html"       class="nav-link" data-page="about.html">About</a></li>
      <li><a href="projects.html"    class="nav-link" data-page="projects.html">Projects</a></li>
      <li><a href="recommender.html" class="nav-link" data-page="recommender.html">AI Recommender</a></li>
      <li><a href="chatbot.html"     class="nav-link" data-page="chatbot.html">AI Chatbot</a></li>
      <li><a href="contact.html"     class="nav-link nav-link-cta" data-page="contact.html">Contact</a></li>
    </ul>
  </div>
</nav>`;

  /* ── 2. FLOATING CHATBOT UI ─────────────────────────────────── */
  var chatHTML = `
<!-- Floating Chat Button -->
<button class="chat-fab" id="chatFab" title="Chat with PathBot AI">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
  <span class="chat-badge" id="chatBadge"></span>
</button>

<!-- Chat Window -->
<div class="chat-window" id="chatWindow" role="dialog" aria-label="PathBot AI Chat">

  <!-- Header -->
  <div class="chat-header">
    <div class="chat-avatar" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-4l-2 2-1.5-1.5 4-4 4 4-1.5 1.5-2-2v4h-1zm5-9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>
      </svg>
    </div>
    <div class="chat-header-info">
      <h4>PathBot <span class="chat-model-tag" id="chatModelTag">AI</span></h4>
      <span class="chat-status"><span class="status-dot"></span><span id="chatStatusText">Ready</span></span>
    </div>
    <div class="chat-header-actions">
      <button class="chat-icon-btn" id="chatSettingsBtn" title="API Settings">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
      </button>
      <button class="chat-icon-btn" id="chatClearBtn" title="Clear chat">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
        </svg>
      </button>
      <button class="chat-icon-btn chat-close" id="chatClose" title="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
  </div>

  <!-- API Settings Panel (hidden by default) -->
  <div class="chat-settings-panel" id="chatSettingsPanel" style="display:none;">
    <p class="settings-title">Claude API Configuration</p>
    <p class="settings-desc">
      Enter your Anthropic API key to enable real AI responses.
      Your key is stored only in your browser's sessionStorage and never sent anywhere except the Anthropic API.
    </p>
    <div class="settings-row">
      <input
        type="password"
        id="apiKeyInput"
        class="settings-input"
        placeholder="sk-ant-api03-..."
        autocomplete="off"
        spellcheck="false"
      />
      <button class="btn btn-primary btn-sm" id="saveApiKeyBtn">Save</button>
    </div>
    <p class="settings-note">
      Get your key at
      <a href="https://console.anthropic.com" target="_blank" rel="noopener" style="color:var(--acc);">console.anthropic.com</a>.
      Leave blank to use smart fallback responses.
    </p>
    <button class="settings-clear-btn" id="clearApiKeyBtn">Remove saved key</button>
  </div>

  <!-- Messages -->
  <div class="chat-messages" id="chatMessages" role="log" aria-live="polite"></div>

  <!-- Quick suggestions -->
  <div class="chat-suggestions-bar" id="chatSugBar"></div>

  <!-- Input row -->
  <div class="chat-input-row">
    <input
      type="text"
      id="chatInput"
      class="chat-input"
      placeholder="Ask me anything…"
      autocomplete="off"
      maxlength="500"
      aria-label="Chat message"
    />
    <button class="chat-send" id="chatSend" title="Send message" aria-label="Send">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
    </button>
  </div>
</div>`;

  /* Inject at start and end of body */
  document.body.insertAdjacentHTML('afterbegin', navHTML);
  document.body.insertAdjacentHTML('beforeend', chatHTML);

})();
