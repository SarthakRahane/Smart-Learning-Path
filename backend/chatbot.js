// ================================================================
//  PORTFOLIO BACKEND — routes/chatbot.js
//
//  Handles:  POST /api/chat
//
//  HOW IT WORKS:
//  ─────────────
//  This route has TWO modes:
//
//  MODE 1 — Claude AI (Real AI):
//    If the request includes a valid Anthropic API key
//    (in req.body.apiKey or the Authorization header),
//    the message is forwarded to the Claude Haiku model.
//    The last 10 conversation turns are sent for memory.
//
//  MODE 2 — Smart Local Fallback (always works, no key needed):
//    A keyword-scoring engine matches the user's message
//    against 14 pre-built intents (projects, career, Python, JS,
//    AI/ML, navigation…). The best-matching response is returned.
//    The bot ALWAYS replies, even with no internet connection.
//
//  REQUEST BODY:
//  {
//    "message": "What projects are on this site?",  // required
//    "history": [ {role, content}, ... ],            // optional
//    "apiKey":  "sk-ant-..."                         // optional
//  }
//
//  RESPONSE:
//  {
//    "reply":  "This portfolio showcases 12+ projects…",
//    "source": "claude" | "local",
//    "chips":  ["suggestion 1", "suggestion 2"]
//  }
// ================================================================

'use strict';

const express = require('express');
const router  = express.Router();
const https   = require('https');   // built-in Node.js — no install needed

// ── System prompt — tells Claude who it is and what it knows ───
const SYSTEM_PROMPT = `You are PathBot, a helpful AI assistant on a developer's portfolio website.

About this portfolio:
- Owner: A full-stack developer and AI/ML engineer with 3+ years experience
- Skills: Python, JavaScript, React, Node.js, TensorFlow, PostgreSQL, MongoDB, Docker, AWS
- 25+ projects built: AI systems, web apps, data dashboards
- Available for freelance work and collaboration

Pages on this website:
- Home (index.html)         — Overview, hero section, featured projects
- About (about.html)        — Background, skills, timeline
- Projects (projects.html)  — Full project gallery with filters
- AI Recommender (recommender.html) — Personalised project suggestions
- AI Chatbot (chatbot.html) — This chat page
- Contact (contact.html)    — Get in touch form

Your behaviour:
- Be friendly, concise (3-5 sentences), use occasional emojis
- Help visitors navigate the site, explain projects and tech concepts
- Give career and learning advice honestly
- If you do not know something, say so and suggest the Contact page`;

// ── Local fallback knowledge base ──────────────────────────────
// Each intent has: keys (trigger words), reply, chips (suggestions)
const FALLBACK_INTENTS = [
  {
    keys:  ['hello', 'hi', 'hey', 'good morning', 'good evening', 'namaste', 'howdy'],
    reply: "Hey there! 👋 I'm PathBot, the AI assistant for this portfolio. I can help you explore projects, get career advice, or answer tech questions. What would you like to know?",
    chips: ['Show me projects', 'About this developer', 'Career advice']
  },
  {
    keys:  ['project', 'portfolio', 'work', 'built', 'showcase', 'demo'],
    reply: "This portfolio has 12+ projects across AI/ML, web dev, and data science. 🚀 Highlights: AI Resume Screener (92% accuracy), Real-Time Analytics Dashboard, and Plant Disease Detector. Check the Projects page for the full gallery with filters!",
    chips: ['AI projects', 'Web dev projects', 'Go to Projects page']
  },
  {
    keys:  ['about', 'who', 'developer', 'background', 'experience'],
    reply: "A full-stack developer with 3+ years of experience and 25+ projects built. Core stack: Python, React, Node.js, TensorFlow, PostgreSQL, Docker. Visit the About page for the full skills breakdown and career timeline!",
    chips: ['Tech stack', 'Contact the developer', 'View projects']
  },
  {
    keys:  ['contact', 'hire', 'email', 'freelance', 'available', 'collaborate'],
    reply: "The developer is open to freelance work and collaborations! 🎉 Use the Contact page to send a message — typical response time is under 24 hours.",
    chips: ['Go to Contact', 'View work first', 'Career advice']
  },
  {
    keys:  ['recommend', 'project idea', 'what should i build', 'ideas', 'suggestion'],
    reply: "The AI Project Recommender is perfect for that! 🤖 Enter your skills and level — the engine scores 20+ project templates and shows your top 5 with a step-by-step build roadmap. Try it on the Recommender page!",
    chips: ['Go to Recommender', 'How does it work?', 'Beginner projects']
  },
  {
    keys:  ['python', 'django', 'flask', 'fastapi', 'pandas', 'numpy'],
    reply: "Python is a fantastic choice! 🐍 For web: FastAPI (fast, modern) or Flask (simple). For data: Pandas + NumPy. For ML: Scikit-learn → TensorFlow/PyTorch. Pick a specialisation and build real projects.",
    chips: ['Python for ML', 'Python web dev', 'Best Python projects']
  },
  {
    keys:  ['javascript', ' js ', 'react', 'node', 'typescript', 'vue', 'next'],
    reply: "JavaScript rules the web! ⚡ Frontend: React (most popular), Vue (elegant), Next.js (full-stack). Backend: Node.js + Express. Use TypeScript for any serious project — it catches bugs early.",
    chips: ['React or Vue?', 'Node.js projects', 'Full-stack roadmap']
  },
  {
    keys:  ['machine learning', ' ml ', ' ai ', 'deep learning', 'neural', 'tensorflow', 'pytorch', 'nlp'],
    reply: "AI/ML is the hottest field in 2025! 🤖 Roadmap: Python basics → NumPy/Pandas → Scikit-learn → TensorFlow or PyTorch → specialise in NLP, Vision, or RL. LLMs are cutting-edge right now.",
    chips: ['ML projects to build', 'Best ML courses', 'AI career path']
  },
  {
    keys:  ['career', 'job', 'salary', 'roadmap', 'get hired', 'interview', 'switch'],
    reply: "Top tech salaries in 2025: 🥇 AI/ML Engineer (₹10–40L), 🥈 Full-Stack Dev (₹8–30L), 🥉 Data Scientist (₹6–25L). To get hired fast: build 3–5 real GitHub projects, practice LeetCode DSA, and network on LinkedIn.",
    chips: ['AI career path', 'Web dev career', 'What projects to build']
  },
  {
    keys:  ['data science', 'data analyst', 'sql', 'tableau', 'statistics'],
    reply: "Data Science is in demand everywhere! 📊 Must-haves: SQL (essential), Python (Pandas, NumPy), Statistics, and a visualisation tool (Tableau or Matplotlib). Start with SQL and Python — everything else builds on those two.",
    chips: ['DS roadmap', 'SQL practice', 'DS projects to build']
  },
  {
    keys:  ['web development', 'frontend', 'backend', 'fullstack', 'html', 'css'],
    reply: "Web dev is a great career path! 🌐 Frontend: HTML → CSS → JavaScript → React. Backend: Node.js or Python → Databases → REST APIs. Combine both for full-stack. Job-ready in 6–12 months of focused practice.",
    chips: ['Frontend vs Backend', 'Best web projects', 'Web dev salary']
  },
  {
    keys:  ['navigate', 'pages', 'where', 'find', 'how to', 'site map'],
    reply: "Site map! 🗺️\n• Home — Overview & featured projects\n• About — Skills, background, timeline\n• Projects — 12+ projects with filters\n• AI Recommender — Personalised project ideas\n• AI Chatbot — You are here!\n• Contact — Send a message",
    chips: ['Go to Projects', 'Go to Recommender', 'Contact page']
  },
  {
    keys:  ['thank', 'thanks', 'great', 'awesome', 'helpful', 'perfect'],
    reply: "You're welcome! 😊 Feel free to ask anything else. Happy coding! 🚀",
    chips: ['Explore projects', 'Career advice', 'Tech questions']
  },
  {
    keys:  ['help', 'what can you do', 'capabilities', 'commands'],
    reply: "Here is what I can help with:\n• 📁 Navigate this portfolio site\n• 💼 Career advice & learning roadmaps\n• 🐍 Programming questions (Python, JS, AI/ML)\n• 💡 Project ideas for your skill level\n• 🗺️ Finding any page on this site\n\nJust type naturally!",
    chips: ['Career advice', 'Tech help', 'Project ideas']
  }
];

// ── Keyword-scoring function ────────────────────────────────────
// Scores one intent against the lower-cased user input.
// Returns a number: higher = better match.
function scoreIntent(intent, inputLower) {
  let score = 0;
  for (const key of intent.keys) {
    const k = key.trim();
    if (inputLower === k)            { score += 10; }  // exact match
    else if (inputLower.includes(k)) { score += 5;  }  // substring match
    else {
      // word-level partial match (only for words longer than 3 chars)
      for (const word of k.split(' ')) {
        if (word.length > 3 && inputLower.includes(word)) { score += 2; }
      }
    }
  }
  return score;
}

// ── Pick the best local response ───────────────────────────────
function getLocalReply(message) {
  const inputLower = message.toLowerCase();
  let bestScore  = 0;
  let bestIntent = null;

  for (const intent of FALLBACK_INTENTS) {
    const score = scoreIntent(intent, inputLower);
    if (score > bestScore) {
      bestScore  = score;
      bestIntent = intent;
    }
  }

  // Return matched intent (minimum score of 2 required)
  if (bestIntent && bestScore >= 2) {
    return { reply: bestIntent.reply, chips: bestIntent.chips || [] };
  }

  // No match — return a generic helpful response
  const generics = [
    "That's a great question! I specialise in this portfolio and tech/career topics. Try asking about projects, Python, JavaScript, AI/ML, or career advice. 😊",
    "I'm not sure about that specific topic! Ask me about projects, programming languages, or career paths — those are my strong suits. 🤖",
    "Good question! For a detailed answer, the Contact page is the best route. I can also help with anything about this portfolio or tech careers!"
  ];
  return {
    reply: generics[Math.floor(Math.random() * generics.length)],
    chips: ['Show projects', 'Career advice', 'Contact page']
  };
}

// ── Call the Claude API ─────────────────────────────────────────
// Uses Node's built-in 'https' module — no extra npm package needed.
// Returns a Promise that resolves to the reply string.
function callClaudeAPI(message, history, apiKey) {
  return new Promise((resolve, reject) => {

    // Combine history + new message into the messages array
    const messages = [
      ...history.slice(-20),               // keep last 20 turns (10 pairs)
      { role: 'user', content: message }
    ];

    const bodyStr = JSON.stringify({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 500,
      system:     SYSTEM_PROMPT,
      messages:   messages
    });

    const options = {
      hostname: 'api.anthropic.com',
      path:     '/v1/messages',
      method:   'POST',
      headers: {
        'Content-Type':      'application/json',
        'Content-Length':    Buffer.byteLength(bodyStr),
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01'
      }
    };

    const req = https.request(options, (res) => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw);

          // Anthropic returns { error: { message } } on failure
          if (parsed.error) {
            return reject(new Error(parsed.error.message || 'Claude API error'));
          }

          // Extract the text from the first content block
          const text = parsed.content &&
                       parsed.content[0] &&
                       parsed.content[0].text;

          resolve(text || 'Sorry, Claude returned an empty response.');
        } catch (e) {
          reject(new Error('Could not parse Claude API response: ' + e.message));
        }
      });
    });

    req.on('error', err => reject(err));
    req.write(bodyStr);
    req.end();
  });
}

// ================================================================
//  ROUTE HANDLER  —  POST /api/chat
// ================================================================
router.post('/', async (req, res) => {

  // 1. Extract fields from the request body
  const { message, history = [], apiKey } = req.body;

  // 2. Validate: message is required
  if (!message || typeof message !== 'string' || message.trim() === '') {
    return res.status(400).json({
      error: 'message is required',
      tip:   'Send: { "message": "your question here" }'
    });
  }

  // Limit message length to 1000 characters
  const cleanMsg = message.trim().substring(0, 1000);

  // 3. Resolve the API key (body > Authorization header)
  const authHeader  = req.headers['authorization'] || '';
  const headerKey   = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const resolvedKey = (apiKey || headerKey || '').trim();

  // 4. Try Claude API if a key was provided
  if (resolvedKey && resolvedKey.length > 20) {
    try {
      console.log('  → Claude API');
      const reply = await callClaudeAPI(cleanMsg, history, resolvedKey);
      return res.json({ reply, source: 'claude', chips: [] });

    } catch (err) {
      // Log warning and fall through to local fallback
      console.warn('  ⚠️  Claude API error:', err.message, '→ using local fallback');
    }
  }

  // 5. Local fallback — add a small delay for natural feel
  console.log('  → Local fallback');
  await new Promise(r => setTimeout(r, 300 + Math.random() * 300));

  const { reply, chips } = getLocalReply(cleanMsg);
  return res.json({ reply, source: 'local', chips });
});

module.exports = router;
