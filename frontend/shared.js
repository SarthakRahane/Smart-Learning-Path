/* ================================================================
   PORTFOLIO — shared.js
   Included on every page. Handles:

   1.  Navbar scroll effect + mobile burger + active link
   2.  Scroll-reveal animations (IntersectionObserver)
   3.  AI Chatbot — Claude API (real AI) with smart fallback

   ── CHATBOT ARCHITECTURE ────────────────────────────────────
   PRIMARY:  Claude API (claude-haiku-3-5-20251001)
             User enters their Anthropic API key in the
             settings panel (⚙ icon). Key stored in
             sessionStorage — never persisted to a server.
             Every message is sent with a system prompt that
             defines the bot's persona and knowledge about
             this portfolio.

   FALLBACK: If no API key is set, or the API call fails,
             the bot falls back to a local rule-based engine
             using keyword scoring (pattern-matching NLP).
             This means the site ALWAYS works, even without a key.

   CONTEXT:  The last 10 turns of conversation history are
             sent with each request so Claude has memory
             of the current session.
   ================================================================ */

'use strict';

/* ============================================================
   1. NAVBAR
   ============================================================ */
(function initNavbar() {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;

  /* Scroll glass effect */
  window.addEventListener('scroll', function () {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* Mobile burger toggle */
  var burger   = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    navLinks.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Mark active link by current filename */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[data-page]').forEach(function (link) {
    link.classList.toggle('active', link.dataset.page === currentPage);
  });
})();

/* ============================================================
   2. SCROLL REVEAL
   ============================================================ */
(function initScrollReveal() {
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
})();

/* ============================================================
   3. AI CHATBOT ENGINE
   ============================================================ */

/* ── SYSTEM PROMPT sent to Claude with every request ── */
var CHATBOT_SYSTEM_PROMPT = `You are PathBot, an AI assistant embedded in a developer's portfolio website.

PERSONA:
- Friendly, knowledgeable, concise
- Enthusiastic about technology and helping people learn
- Occasionally uses relevant emojis for warmth (not excessively)
- Responds in plain language — no jargon unless the user is technical

THIS PORTFOLIO BELONGS TO:
- A full-stack developer and AI/ML engineer
- Skills: Python, JavaScript/TypeScript, React, Node.js, TensorFlow, PyTorch, PostgreSQL, MongoDB, Docker, AWS
- Experience: 3+ years, 25+ projects built
- Available for freelance work and collaborations

PAGES ON THIS WEBSITE:
- Home (index.html): Overview, featured projects, hero
- About (about.html): Background, skills with progress bars, timeline
- Projects (projects.html): Full gallery of 12+ projects with category filters
- AI Recommender (recommender.html): Enter skills → get AI-scored project suggestions with roadmaps
- AI Chatbot (chatbot.html): This full-page chat experience
- Contact (contact.html): Contact form, FAQ

FEATURED PROJECTS:
1. AI Resume Screener — NLP, BERT embeddings, 92% accuracy, Flask + React
2. Real-Time Analytics Dashboard — WebSocket, D3.js, Redis, 10K+ users
3. E-Commerce Platform — Stripe payments, MongoDB, 5K+ active users
4. Multilingual Chatbot — spaCy NLP, intent recognition, Flask
5. Plant Disease Detection — CNN (ResNet), TensorFlow, 96% accuracy
6. Network Intrusion Detection — Random Forest, XGBoost, NSL-KDD dataset

YOUR JOB:
- Help users navigate the site
- Explain projects, tech stack, and AI concepts clearly
- Give honest, useful career and learning advice
- Answer programming and technology questions
- Be concise (3-5 sentences max unless more detail is requested)
- Do NOT make up facts about the portfolio owner. Stick to what's above.
- If asked something you don't know, say so and suggest the Contact page.`;

/* ── FALLBACK rule-based engine (used when no API key is set) ── */
var FALLBACK_INTENTS = [
  {
    keys: ['hello', 'hi ', 'hey', 'good morning', 'good evening', 'namaste', 'howdy'],
    response: "Hey there! 👋 I'm PathBot, the AI assistant for this portfolio. I can help you explore projects, answer tech questions, or give career advice. What would you like to know?",
    suggestions: ['Show projects', 'About this developer', 'Career advice']
  },
  {
    keys: ['project', 'portfolio', 'work', 'built', 'made', 'showcase'],
    response: "This portfolio has 12+ projects spanning AI/ML, web dev, data science, and cybersecurity. 🚀 Highlights include an AI Resume Screener (92% accuracy), Real-Time Analytics Dashboard, and Plant Disease Detector. Head to the **Projects page** to see them all with filters!",
    suggestions: ['Go to Projects', 'AI projects', 'Tell me about the resume screener']
  },
  {
    keys: ['about', 'who', 'developer', 'background', 'experience', 'team'],
    response: "This portfolio belongs to a full-stack developer with 3+ years of experience and 25+ projects. Core stack: Python, React, Node.js, TensorFlow, PostgreSQL, Docker. Check the **About page** for the full timeline, skill bars, and education background!",
    suggestions: ['Go to About page', 'Tech stack details', 'Contact the developer']
  },
  {
    keys: ['contact', 'hire', 'email', 'reach', 'collaborate', 'freelance', 'available'],
    response: "The developer is available for freelance projects and collaborations! 🎉 Use the **Contact page** to send a message — typical response time is under 24 hours. Open to web apps, AI integrations, and data projects.",
    suggestions: ['Go to Contact', 'What projects are taken on?', 'Availability']
  },
  {
    keys: ['recommend', 'suggest', 'project idea', 'what should i build', 'ideas', 'what to build'],
    response: "The **AI Project Recommender** on this site is perfect for you! 🤖 Enter your programming languages, technologies, and experience level — the AI engine scores 20+ project templates and shows your top 5 matches with a full build roadmap.",
    suggestions: ['Go to Recommender', 'How does it work?', 'Beginner project ideas']
  },
  {
    keys: ['python', 'django', 'flask', 'fastapi', 'pandas', 'numpy'],
    response: "Python is a fantastic choice! 🐍 For web: Flask (lightweight APIs) or FastAPI (async, type-safe). For data: Pandas + NumPy + Matplotlib. For ML: Scikit-learn → TensorFlow/PyTorch. Start with the basics, then pick a specialisation based on your interests.",
    suggestions: ['Python for ML', 'Python web dev', 'Best Python projects to build']
  },
  {
    keys: ['javascript', ' js ', 'react', 'node', 'vue', 'typescript', 'next'],
    response: "JavaScript powers the modern web! ⚡ Frontend: React (most jobs), Vue (elegant), Next.js (full-stack). Backend: Node.js + Express or NestJS. Always use TypeScript for anything serious — it catches so many bugs before runtime.",
    suggestions: ['React vs Vue', 'Node.js projects', 'Full-stack roadmap']
  },
  {
    keys: ['machine learning', 'ml', ' ai ', 'artificial intelligence', 'deep learning', 'neural', 'llm', 'gpt', 'nlp'],
    response: "ML/AI is booming right now! 🤖 Roadmap: Math foundations → Python + Pandas → Scikit-learn (classical ML) → TensorFlow or PyTorch (deep learning) → specialize in NLP, Vision, or RL. In 2025, LLM integration and agentic AI are the hottest areas.",
    suggestions: ['ML projects to build', 'Best ML courses', 'AI career path']
  },
  {
    keys: ['career', 'job', 'salary', 'roadmap', 'get hired', 'interview', 'how to become'],
    response: "Top tech careers in 2025: 🥇 AI/ML Engineer (₹10-40L), 🥈 Full-Stack Dev (₹8-30L), 🥉 Data Scientist (₹6-25L). To get hired fast: build 3-5 real projects, put them on GitHub, contribute to open source, and practice DSA on LeetCode. Network actively on LinkedIn.",
    suggestions: ['What projects to build', 'AI career specifically', 'Frontend career']
  },
  {
    keys: ['navigate', 'pages', 'where', 'find', 'site map', 'how to'],
    response: "Here's the full site map! 🗺️\n\n• **Home** — Hero, featured projects, overview\n• **About** — Skills, timeline, background\n• **Projects** — Full gallery (12+ projects) with filters\n• **AI Recommender** — Personalised project suggestions\n• **AI Chatbot** — This full-page chat (you're here!)\n• **Contact** — Get in touch form",
    suggestions: ['Go to Projects', 'Go to Recommender', 'Contact page']
  },
  {
    keys: ['thank', 'thanks', 'thx', 'ty ', 'great', 'awesome', 'perfect', 'helpful'],
    response: "You're welcome! 😊 Feel free to ask anything else — I'm here all day. Happy coding! 🚀",
    suggestions: ['More questions', 'Explore Projects', 'Contact page']
  },
  {
    keys: ['help', 'what can you do', 'capabilities', 'commands'],
    response: "Here's what I can help with! 🤖\n\n• **Navigation** — Find any page or section\n• **Projects** — Explain any project in detail\n• **Tech questions** — Python, JS, AI/ML, databases, DevOps\n• **Career advice** — Roadmaps, salaries, interview tips\n• **Learning paths** — What to learn next based on your goals\n\nJust type naturally — I understand plain English!",
    suggestions: ['Tech advice', 'Career paths', 'Project ideas']
  }
];

/* ── CHATBOT STATE ── */
var chatState = {
  isOpen:       false,
  isTyping:     false,
  apiKey:       '',               /* Loaded from sessionStorage on init */
  history:      [],               /* Array of { role, content } for API */
  messageCount: 0,
  useApi:       false             /* true when a valid API key is present */
};

/* ── UTILITIES ── */
function escHtml(s) {
  var d = document.createElement('div');
  d.appendChild(document.createTextNode(String(s)));
  return d.innerHTML;
}

function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function getTime() {
  var d = new Date();
  return d.getHours().toString().padStart(2, '0') + ':' +
         d.getMinutes().toString().padStart(2, '0');
}

/* ── MARKDOWN-LITE FORMATTER ──
   Converts **bold**, *italic*, \n to HTML for display */
function formatMessage(text) {
  return escHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g,     '<em>$1</em>')
    .replace(/`(.*?)`/g,       '<code style="background:var(--bg);padding:1px 5px;border-radius:3px;font-family:monospace;font-size:0.88em;">$1</code>')
    .replace(/\n/g,            '<br>');
}

/* ── FALLBACK MATCHER ── */
function matchFallback(input) {
  var lower = input.toLowerCase();
  var bestScore = 0;
  var bestIntent = null;

  FALLBACK_INTENTS.forEach(function (intent) {
    var score = 0;
    intent.keys.forEach(function (key) {
      var k = key.trim();
      if (lower === k)            { score += 10; }
      else if (lower.includes(k)) { score += 5; }
      else {
        k.split(' ').forEach(function (w) {
          if (w.length > 3 && lower.includes(w)) { score += 2; }
        });
      }
    });
    if (score > bestScore) { bestScore = score; bestIntent = intent; }
  });

  return bestScore >= 2 ? bestIntent : null;
}

var GENERIC_FALLBACKS = [
  "That's a great question! I don't have a specific answer for that, but you can ask me about projects, career paths, tech stacks, or how to navigate this site. 😊",
  "Hmm, not sure about that one! Try asking about the projects, AI tools, or career advice — those are my strong suits. 🤖",
  "I'd love to help more with that! For detailed enquiries, the **Contact page** is the best route. I can also answer questions about projects, tech, or learning paths."
];

/* ── DOM HELPERS ── */
function getChatMessages() { return document.getElementById('chatMessages'); }
function getChatInput()    { return document.getElementById('chatInput'); }
function getSugBar()       { return document.getElementById('chatSugBar'); }

function scrollToBottom() {
  var el = getChatMessages();
  if (el) { el.scrollTop = el.scrollHeight; }
}

/* ── APPEND A MESSAGE BUBBLE ── */
function appendMessage(role, text, suggestions) {
  var container = getChatMessages();
  if (!container) return;

  /* Clear suggestion bar */
  var sugBar = getSugBar();
  if (sugBar) sugBar.innerHTML = '';

  var isBot = role === 'bot';
  var msg   = document.createElement('div');
  msg.className = 'msg ' + role;

  msg.innerHTML =
    '<div class="msg-avatar" aria-hidden="true">' +
      (isBot ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>'
             : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v2h20v-2c0-3.3-6.7-5-10-5z"/></svg>') +
    '</div>' +
    '<div class="msg-body">' +
      '<div class="msg-bubble">' + formatMessage(text) + '</div>' +
      '<div class="msg-time">' + getTime() + '</div>' +
    '</div>';

  container.appendChild(msg);
  chatState.messageCount++;

  /* Suggestions */
  if (suggestions && suggestions.length && isBot && sugBar) {
    suggestions.forEach(function (s) {
      var chip = document.createElement('button');
      chip.className = 'chat-sug';
      chip.textContent = s;
      chip.addEventListener('click', function () {
        sugBar.innerHTML = '';
        sendChatMessage(s);
      });
      sugBar.appendChild(chip);
    });
  }

  scrollToBottom();
  chatState.history.push({ role: isBot ? 'assistant' : 'user', content: text });

  /* Keep history at max 20 turns (10 pairs) to control token usage */
  if (chatState.history.length > 20) {
    chatState.history = chatState.history.slice(chatState.history.length - 20);
  }
}

/* ── TYPING INDICATOR ── */
function showTyping() {
  var container = getChatMessages();
  if (!container || chatState.isTyping) return;
  chatState.isTyping = true;

  var t = document.createElement('div');
  t.className = 'msg bot';
  t.id = 'chatTyping';
  t.innerHTML =
    '<div class="msg-avatar" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg></div>' +
    '<div class="msg-body"><div class="msg-bubble typing-bubble"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div></div>';
  container.appendChild(t);
  scrollToBottom();
}

function hideTyping() {
  var el = document.getElementById('chatTyping');
  if (el) el.remove();
  chatState.isTyping = false;
}

/* ── STATUS LINE ── */
function setStatus(text, isError) {
  var el = document.getElementById('chatStatusText');
  if (el) {
    el.textContent = text;
    el.style.color = isError ? '#f87171' : '';
  }
}

/* ── UPDATE MODEL TAG ── */
function updateModelTag() {
  var tag = document.getElementById('chatModelTag');
  if (tag) tag.textContent = chatState.useApi ? 'Claude' : 'Local';
}

/* ════════════════════════════════════════════════════════════
   CLAUDE API CALL
   Sends the current message + last 10 turns of history to
   claude-haiku-3-5-20251001 via the Anthropic /v1/messages endpoint.
   ════════════════════════════════════════════════════════════ */
async function callClaudeAPI(userMessage) {
  /* Build messages array: full history + new user message */
  var messages = chatState.history
    .slice()                              /* copy so we don't mutate */
    .concat([{ role: 'user', content: userMessage }]);

  var requestBody = {
    model:      'claude-haiku-4-5-20251001',
    max_tokens: 600,
    system:     CHATBOT_SYSTEM_PROMPT,
    messages:   messages
  };

  var response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type':         'application/json',
      'x-api-key':            chatState.apiKey,
      'anthropic-version':    '2023-06-01',
      'anthropic-dangerous-allow-browser': 'true'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    var errData = await response.json().catch(function(){ return {}; });
    var errMsg  = (errData.error && errData.error.message) || ('HTTP ' + response.status);
    throw new Error(errMsg);
  }

  var data = await response.json();

  /* Extract text from response */
  var replyText = '';
  if (data.content && data.content.length > 0) {
    data.content.forEach(function (block) {
      if (block.type === 'text') { replyText += block.text; }
    });
  }

  return replyText.trim() || 'Sorry, I got an empty response. Please try again.';
}

/* ── MAIN SEND HANDLER ── */
async function sendChatMessage(text) {
  text = (text || '').trim();
  if (!text || chatState.isTyping) return;

  /* Disable input while processing */
  var input   = getChatInput();
  var sendBtn = document.getElementById('chatSend');
  if (input)   { input.value = ''; input.disabled = true; }
  if (sendBtn) { sendBtn.disabled = true; }

  appendMessage('user', text);
  showTyping();
  setStatus('Thinking…');

  /* Delay range: 500-900ms for realism */
  var minDelay = chatState.useApi ? 0 : 600 + Math.random() * 400;

  try {
    var replyText;

    if (chatState.useApi && chatState.apiKey) {
      /* ── REAL AI via Claude API ── */
      replyText = await Promise.all([
        callClaudeAPI(text),
        new Promise(function(r){ setTimeout(r, 400); })  /* min 400ms */
      ]).then(function(results){ return results[0]; });

    } else {
      /* ── SMART FALLBACK ── */
      await new Promise(function(r){ setTimeout(r, minDelay); });
      var intent = matchFallback(text);
      if (intent) {
        replyText = intent.response;
        /* Will pass suggestions separately */
        hideTyping();
        setStatus('Ready');
        appendMessage('bot', replyText, intent.suggestions);
        if (input)   { input.disabled = false; input.focus(); }
        if (sendBtn) { sendBtn.disabled = false; }
        return;
      } else {
        replyText = GENERIC_FALLBACKS[Math.floor(Math.random() * GENERIC_FALLBACKS.length)];
      }
    }

    hideTyping();
    setStatus('Ready');
    appendMessage('bot', replyText);

  } catch (err) {
    hideTyping();
    console.error('[PathBot] API error:', err.message);

    /* Graceful degradation: fall back to local engine */
    var fbIntent = matchFallback(text);
    if (fbIntent) {
      setStatus('Using local responses', false);
      appendMessage('bot', fbIntent.response + '\n\n*(Note: Claude API unavailable — using local responses)*', fbIntent.suggestions);
    } else {
      setStatus('API error — check key', true);
      appendMessage('bot',
        "Sorry, I couldn't reach the Claude API right now. Error: **" + escHtml(err.message) + "**\n\n" +
        "Check your API key in ⚙ Settings, or I'll answer with my local knowledge instead. " +
        "You can also visit the **Contact page** for direct help.",
        ['Try again', 'Use local mode', 'Contact page']
      );
    }
  }

  if (input)   { input.disabled = false; input.focus(); }
  if (sendBtn) { sendBtn.disabled = false; }
}

/* ── API KEY MANAGEMENT ── */
function loadApiKey() {
  try {
    var key = sessionStorage.getItem('pathbot_api_key') || '';
    chatState.apiKey  = key;
    chatState.useApi  = key.length > 20;
    updateModelTag();
  } catch (e) { /* sessionStorage blocked */ }
}

function saveApiKey(key) {
  key = (key || '').trim();
  try {
    if (key) {
      sessionStorage.setItem('pathbot_api_key', key);
      chatState.apiKey = key;
      chatState.useApi = key.length > 20;
    } else {
      sessionStorage.removeItem('pathbot_api_key');
      chatState.apiKey = '';
      chatState.useApi = false;
    }
    updateModelTag();
  } catch (e) { /* sessionStorage blocked */ }
}

/* ── SETTINGS PANEL ── */
function initSettingsPanel() {
  var settingsBtn  = document.getElementById('chatSettingsBtn');
  var settingsPanel = document.getElementById('chatSettingsPanel');
  var saveBtn      = document.getElementById('saveApiKeyBtn');
  var clearKeyBtn  = document.getElementById('clearApiKeyBtn');
  var apiKeyInput  = document.getElementById('apiKeyInput');

  if (!settingsBtn || !settingsPanel) return;

  /* Pre-fill input with saved key */
  if (apiKeyInput && chatState.apiKey) {
    apiKeyInput.value = chatState.apiKey;
  }

  settingsBtn.addEventListener('click', function () {
    var isVisible = settingsPanel.style.display !== 'none';
    settingsPanel.style.display = isVisible ? 'none' : 'block';
    if (!isVisible && apiKeyInput) { apiKeyInput.focus(); }
  });

  if (saveBtn) {
    saveBtn.addEventListener('click', function () {
      var key = apiKeyInput ? apiKeyInput.value.trim() : '';
      saveApiKey(key);
      settingsPanel.style.display = 'none';
      setStatus(chatState.useApi ? 'Claude API active ✓' : 'Ready (no key)');
      setTimeout(function () { setStatus('Ready'); }, 3000);
      if (!chatState.messageCount) {
        /* Show updated welcome if no messages yet */
        var container = getChatMessages();
        if (container) container.innerHTML = '';
        chatState.history = [];
        showWelcomeMessage();
      }
    });
  }

  if (clearKeyBtn) {
    clearKeyBtn.addEventListener('click', function () {
      saveApiKey('');
      if (apiKeyInput) apiKeyInput.value = '';
      settingsPanel.style.display = 'none';
      setStatus('API key removed');
      setTimeout(function () { setStatus('Ready'); }, 2000);
    });
  }

  /* Save on Enter */
  if (apiKeyInput) {
    apiKeyInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { saveBtn && saveBtn.click(); }
    });
  }
}

/* ── WELCOME MESSAGE ── */
function showWelcomeMessage() {
  var greeting = chatState.useApi
    ? "👋 Hi! I'm **PathBot**, powered by Claude AI. I have full conversational memory for this session.\n\nI can help you:\n• Navigate and explore this portfolio\n• Discuss any project in depth\n• Answer programming and career questions\n• Give personalised advice based on your goals\n\nWhat would you like to know?"
    : "👋 Hi! I'm **PathBot**. I'm running in local mode right now (no API key set).\n\nI can still help with:\n• Navigating this portfolio site\n• Explaining projects and the tech stack\n• Career and learning advice\n• Tech questions (Python, JS, AI/ML, etc.)\n\nFor full AI responses, add your Claude API key via ⚙ Settings. What would you like to know?";

  appendMessage('bot', greeting, ['Show me projects', 'Career advice', 'Tech help', 'API Settings']);
}

/* ── CLEAR CHAT ── */
function clearChat() {
  var container = getChatMessages();
  var sugBar    = getSugBar();
  if (container) container.innerHTML = '';
  if (sugBar)    sugBar.innerHTML    = '';
  chatState.history      = [];
  chatState.messageCount = 0;
  showWelcomeMessage();
}

/* ── CHATBOT INIT ── */
(function initChatbot() {
  var fab      = document.getElementById('chatFab');
  var win      = document.getElementById('chatWindow');
  var closeBtn = document.getElementById('chatClose');
  var clearBtn = document.getElementById('chatClearBtn');
  var input    = getChatInput();
  var sendBtn  = document.getElementById('chatSend');

  if (!fab || !win) return;

  loadApiKey();
  initSettingsPanel();

  /* Toggle window */
  function openChat() {
    chatState.isOpen = true;
    win.classList.add('open');
    var badge = document.getElementById('chatBadge');
    if (badge) badge.style.display = 'none';
    if (!chatState.messageCount) { showWelcomeMessage(); }
    setTimeout(function () { if (input) input.focus(); }, 350);
  }

  function closeChat() {
    chatState.isOpen = false;
    win.classList.remove('open');
    var panel = document.getElementById('chatSettingsPanel');
    if (panel) panel.style.display = 'none';
  }

  fab.addEventListener('click', function () {
    chatState.isOpen ? closeChat() : openChat();
  });
  if (closeBtn) closeBtn.addEventListener('click', closeChat);
  if (clearBtn) clearBtn.addEventListener('click', clearChat);

  /* Close on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && chatState.isOpen) closeChat();
  });

  /* Send message */
  function handleSend() {
    var text = input ? input.value.trim() : '';
    if (text) sendChatMessage(text);
  }

  if (sendBtn) sendBtn.addEventListener('click', handleSend);
  if (input)   input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  });

})();

/* ============================================================
   GLOBAL EXPORTS (used by chatbot.html page-level script)
   ============================================================ */
window.PathBot = {
  send:       sendChatMessage,
  clear:      clearChat,
  appendMsg:  appendMessage,
  getHistory: function () { return chatState.history.slice(); },
  isUsingApi: function () { return chatState.useApi; }
};
